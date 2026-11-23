"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FollowService = void 0;
const enum_1 = require("../../common/enum");
const exceptions_1 = require("../../common/exceptions");
const repository_1 = require("../../common/repository");
const service_1 = require("../../common/service");
const objectId_1 = require("../../common/utils/objectId");
const SAFE_USER_FIELDS = 'firstname lastname image isPrivate';
class FollowService {
    followRepository = new repository_1.FollowRepository();
    userRepository = new repository_1.UserRepository();
    async getUser(id) {
        const user = await this.userRepository.findById({ id: (0, objectId_1.toObjectId)(id) });
        if (!user)
            throw new exceptions_1.NotFoundException('User not found');
        return user;
    }
    async follow(user, targetId) {
        const target = await this.getUser(targetId);
        if (target._id.equals(user._id)) {
            throw new exceptions_1.BadRequestException("You can't follow yourself");
        }
        const exists = await this.followRepository.findOne({
            filter: { follower: user._id, following: target._id },
        });
        if (exists) {
            throw new exceptions_1.ConflictException(exists.status === enum_1.RequestStatusEnum.ACCEPTED
                ? 'Already following'
                : 'Follow request already pending');
        }
        try {
            return await this.followRepository.createOne({
                data: {
                    follower: user._id,
                    following: target._id,
                    status: target.isPrivate
                        ? enum_1.RequestStatusEnum.PENDING
                        : enum_1.RequestStatusEnum.ACCEPTED,
                },
            });
        }
        catch (error) {
            if (error?.code === 11000)
                throw new exceptions_1.ConflictException('Already following');
            throw error;
        }
    }
    async unfollow(user, targetId) {
        const result = await this.followRepository.deleteOne({
            filter: { follower: user._id, following: (0, objectId_1.toObjectId)(targetId) },
        });
        if (!result.deletedCount) {
            throw new exceptions_1.NotFoundException('You are not following this user');
        }
    }
    async incomingRequests(user, { page, limit }) {
        return await this.followRepository.paginate({
            filter: { following: user._id, status: enum_1.RequestStatusEnum.PENDING },
            options: {
                populate: [{ path: 'follower', select: SAFE_USER_FIELDS }],
                sort: { createdAt: -1 },
            },
            page,
            limit,
        });
    }
    async respond(user, followId, action) {
        const request = await this.followRepository.findOne({
            filter: {
                _id: (0, objectId_1.toObjectId)(followId),
                following: user._id,
                status: enum_1.RequestStatusEnum.PENDING,
            },
        });
        if (!request)
            throw new exceptions_1.NotFoundException('Follow request not found');
        if (action === 'accept') {
            request.status = enum_1.RequestStatusEnum.ACCEPTED;
            await request.save();
            return request;
        }
        await this.followRepository.deleteOne({ filter: { _id: request._id } });
        return;
    }
    async followers(viewer, userId, { page, limit }) {
        const target = await this.getUser(userId);
        if (!(await service_1.privacyService.canView({ viewer, target }))) {
            throw new exceptions_1.ForbiddenException('This account is private');
        }
        return await this.followRepository.paginate({
            filter: { following: target._id, status: enum_1.RequestStatusEnum.ACCEPTED },
            options: {
                populate: [{ path: 'follower', select: SAFE_USER_FIELDS }],
                sort: { createdAt: -1 },
            },
            page,
            limit,
        });
    }
    async following(viewer, userId, { page, limit }) {
        const target = await this.getUser(userId);
        if (!(await service_1.privacyService.canView({ viewer, target }))) {
            throw new exceptions_1.ForbiddenException('This account is private');
        }
        return await this.followRepository.paginate({
            filter: { follower: target._id, status: enum_1.RequestStatusEnum.ACCEPTED },
            options: {
                populate: [{ path: 'following', select: SAFE_USER_FIELDS }],
                sort: { createdAt: -1 },
            },
            page,
            limit,
        });
    }
}
exports.FollowService = FollowService;
exports.default = new FollowService();
