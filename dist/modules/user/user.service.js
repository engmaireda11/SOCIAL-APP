"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const enum_1 = require("../../common/enum");
const exceptions_1 = require("../../common/exceptions");
const repository_1 = require("../../common/repository");
const user_repository_1 = require("../../common/repository/user.repository");
const security_1 = require("../../common/security");
const service_1 = require("../../common/service");
const service_2 = require("../../common/service");
const objectId_1 = require("../../common/utils/objectId");
const config_1 = require("../../config");
const cloud_service_1 = require("./../../common/service/cloud.service");
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
class UserService {
    tokenservices;
    cacheservices;
    userRepository;
    followRepository;
    friendRequestRepository;
    cloudServices;
    constructor() {
        this.tokenservices = service_2.tokenServices;
        this.cacheservices = service_1.cacheService;
        this.cloudServices = cloud_service_1.cloudServices;
        this.userRepository = new user_repository_1.UserRepository();
        this.followRepository = new repository_1.FollowRepository();
        this.friendRequestRepository = new repository_1.FriendRequestRepository();
    }
    async rotateToken(payload, user, issuer) {
        const accessExpirsIn = (payload.iat + config_1.ACCESS_TOKEN_EXPIRES_IN) * 1000;
        const currentTime = Date.now() + 5 * 60000;
        if (currentTime < accessExpirsIn) {
            throw new exceptions_1.ConflictException("sorry we cannot create login credentials while current access token still within time range ");
        }
        const data = await service_2.tokenServices.createLoginCredentails({ user, issuer });
        await service_2.tokenServices.createRevokeToken({ payload });
        return data;
    }
    async logout(payload, user, { action = enum_1.LogoutEnum.DEVICE }) {
        switch (action) {
            case enum_1.LogoutEnum.ALL:
                user.changeCredentailsTime = new Date();
                await user.save();
                await this.cacheservices.del({
                    key: await this.cacheservices.keys({
                        prefix: service_2.tokenServices.userBaseRevokeTokenKey({
                            userId: payload.sub,
                        }),
                    }),
                });
                break;
            default:
                await this.tokenservices.createRevokeToken({ payload });
                break;
        }
        return;
    }
    async setPrivacy(user, isPrivate) {
        user.isPrivate = isPrivate;
        await user.save();
        if (!isPrivate) {
            await this.followRepository.updateMany({
                filter: { following: user._id, status: enum_1.RequestStatusEnum.PENDING },
                update: { status: enum_1.RequestStatusEnum.ACCEPTED },
                options: {},
            });
        }
        return { isPrivate };
    }
    async updateProfile(user, data) {
        const update = { ...data };
        if (data.phone)
            update.phone = await (0, security_1.encryption)(data.phone);
        return await this.userRepository.findByIdAndUpdate({
            id: user._id,
            update,
            options: { projection: { password: 0 } },
        });
    }
    async changePassword(user, { oldPassword, password }) {
        if (user.provider !== enum_1.ProviderEnum.SYSTEM) {
            throw new exceptions_1.BadRequestException("Google accounts have no password");
        }
        const match = await (0, security_1.compare)(oldPassword, user.password, enum_1.HashingApproachEnum.ARGON2);
        if (!match)
            throw new exceptions_1.BadRequestException("Invalid old password");
        user.password = await (0, security_1.hash)({
            plainText: password,
            approach: enum_1.HashingApproachEnum.ARGON2,
        });
        user.changeCredentailsTime = new Date();
        await user.save();
    }
    async deleteAccount(user, password) {
        if (user.provider === enum_1.ProviderEnum.SYSTEM) {
            const match = await (0, security_1.compare)(password ?? "", user.password, enum_1.HashingApproachEnum.ARGON2);
            if (!match)
                throw new exceptions_1.BadRequestException("Invalid password");
        }
        await this.userRepository.updateOne({
            filter: { _id: user._id },
            update: {
                status: enum_1.AccountStatusEnum.ARCHIVED,
                changeCredentailsTime: new Date(),
            },
            options: {},
        });
        await this.followRepository.deleteMany({
            filter: { $or: [{ follower: user._id }, { following: user._id }] },
        });
        await this.cloudServices.deleteFolderByPrefix({
            Prefix: `User/${user._id.toString()}`,
        });
    }
    async getProfile(viewer, id) {
        const target = await this.userRepository.findById({ id: (0, objectId_1.toObjectId)(id) });
        if (!target)
            throw new exceptions_1.NotFoundException("User not found");
        const isOwner = viewer._id.equals(target._id);
        const relation = isOwner
            ? null
            : await this.followRepository.findOne({
                filter: { follower: viewer._id, following: target._id },
            });
        const followStatus = isOwner
            ? "self"
            : !relation
                ? "none"
                : relation.status === enum_1.RequestStatusEnum.ACCEPTED
                    ? "following"
                    : "pending";
        const canView = !target.isPrivate ||
            isOwner ||
            relation?.status === enum_1.RequestStatusEnum.ACCEPTED;
        const [followersCount, followingCount] = await Promise.all([
            this.followRepository.countDocuments({
                filter: { following: target._id, status: enum_1.RequestStatusEnum.ACCEPTED },
            }),
            this.followRepository.countDocuments({
                filter: { follower: target._id, status: enum_1.RequestStatusEnum.ACCEPTED },
            }),
        ]);
        const base = {
            id: target._id,
            firstname: target.firstname,
            lastname: target.lastname,
            image: target.image,
            isPrivate: target.isPrivate,
            followStatus,
            followersCount,
            followingCount,
            canView,
        };
        return canView
            ? { ...base, coverImage: target.coverImage, createdAt: target.createdAt }
            : base;
    }
    async search(user, { q, page, limit }) {
        const conditions = q
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 3)
            .map((word) => {
            const re = new RegExp("^" + escapeRegex(word), "i");
            return { $or: [{ firstname: re }, { lastname: re }] };
        });
        return await this.userRepository.paginate({
            filter: {
                _id: { $ne: user._id },
                confirmEmail: { $exists: true },
                $and: conditions,
            },
            options: {
                select: "firstname lastname image isPrivate",
                sort: { firstname: 1, lastname: 1 },
            },
            page,
            limit,
        });
    }
    async suggestions(user, limit = 20) {
        const relations = await this.followRepository.find({
            filter: { follower: user._id },
            options: { select: "following status" },
        });
        const excluded = [user._id, ...relations.map((r) => r.following)];
        const myFollowing = relations
            .filter((r) => r.status === enum_1.RequestStatusEnum.ACCEPTED)
            .map((r) => r.following);
        let suggestions = [];
        if (myFollowing.length) {
            suggestions = await this.followRepository.aggregate([
                {
                    $match: {
                        follower: { $in: myFollowing },
                        status: enum_1.RequestStatusEnum.ACCEPTED,
                        following: { $nin: excluded },
                    },
                },
                { $group: { _id: "$following", mutualCount: { $sum: 1 } } },
                { $sort: { mutualCount: -1 } },
                { $limit: limit },
                {
                    $lookup: {
                        from: "users",
                        localField: "_id",
                        foreignField: "_id",
                        as: "user",
                    },
                },
                { $unwind: "$user" },
                {
                    $match: {
                        "user.status": enum_1.AccountStatusEnum.ACTIVE,
                        "user.confirmEmail": { $exists: true },
                    },
                },
                {
                    $project: {
                        _id: 0,
                        id: "$user._id",
                        firstname: "$user.firstname",
                        lastname: "$user.lastname",
                        image: "$user.image",
                        isPrivate: "$user.isPrivate",
                        mutualCount: 1,
                    },
                },
            ]);
        }
        if (suggestions.length < limit) {
            const have = suggestions.map((s) => s.id);
            const filler = await this.userRepository.find({
                filter: {
                    _id: { $nin: [...excluded, ...have] },
                    confirmEmail: { $exists: true },
                },
                options: {
                    select: "firstname lastname image isPrivate",
                    sort: { createdAt: -1 },
                    limit: limit - suggestions.length,
                },
            });
            suggestions.push(...filler.map((u) => ({
                id: u._id,
                firstname: u.firstname,
                lastname: u.lastname,
                image: u.image,
                isPrivate: u.isPrivate,
                mutualCount: 0,
            })));
        }
        return suggestions;
    }
    async profileImage({ ContentType, OriginalFileName, }, user) {
        const { Key, url } = await this.cloudServices.createPresignedUploadAssetLink({
            ContentType,
            OriginalFileName,
            path: `User/${user._id.toString()}/profile`,
        });
        return url;
    }
    async coverImages(files, user) {
        const oldCoverImage = user.coverImage || [];
        user.coverImage = await this.cloudServices.uploadAssets({
            files,
            path: `User/${user._id.toString()}/cover`,
        });
        await user.save();
        if (oldCoverImage?.length) {
            await this.cloudServices.deleteAssets({ Keys: oldCoverImage });
        }
        return user.toJSON();
    }
    async sendFriendRequest(sender, { receiverId, note }) {
        if (sender._id.equals(receiverId)) {
            throw new exceptions_1.BadRequestException("You cannot send a friend request to yourself");
        }
        const receiver = await this.userRepository.findOne({
            filter: { _id: receiverId },
        });
        if (!receiver) {
            throw new exceptions_1.NotFoundException("Receiver Is Not Exist");
        }
        const duplicatedRequest = await this.friendRequestRepository.findOne({
            filter: {
                receiverId: { $in: [receiverId, sender._id] },
                senderId: { $in: [receiverId, sender._id] },
            },
        });
        if (duplicatedRequest) {
            throw new exceptions_1.ConflictException("Request Already Exist");
        }
        const request = await this.friendRequestRepository.create({
            data: {
                receiverId: receiver._id,
                senderId: sender._id,
                note,
            },
        });
        return request.toJSON();
    }
    async acceptFriendRequest(user, { friendRequesId }) {
        const request = await this.friendRequestRepository.findOneAndUpdate({
            filter: {
                _id: friendRequesId,
                status: enum_1.FriendRequestEnum.PENDING,
                receiverId: user._id,
            },
            update: {
                status: enum_1.FriendRequestEnum.ACCEPTED,
            },
        });
        if (!request) {
            throw new exceptions_1.NotFoundException("Invalid Request");
        }
        await Promise.all([
            this.userRepository.updateOne({
                filter: { _id: request.receiverId },
                update: {
                    $addToSet: {
                        friends: request.senderId,
                    },
                },
            }),
            this.userRepository.updateOne({
                filter: { _id: request.senderId },
                update: {
                    $addToSet: {
                        friends: request.receiverId,
                    },
                },
            }),
        ]);
        return request.toJSON();
    }
    async cancelFriendRequest(user, { friendRequesId }) {
        const request = await this.friendRequestRepository.findOneAndDelet({
            filter: {
                _id: friendRequesId,
                status: enum_1.FriendRequestEnum.PENDING,
                $or: [
                    { senderId: user._id },
                    { receiverId: user._id }
                ],
            },
        });
        if (!request) {
            throw new exceptions_1.NotFoundException("Invalid Request");
        }
        return request.toJSON();
    }
}
exports.UserService = UserService;
exports.default = new UserService();
