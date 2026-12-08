"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostService = void 0;
const post_enum_js_1 = require("../../common/enum/post.enum.js");
const exceptions_1 = require("../../common/exceptions");
const repository_1 = require("../../common/repository");
const objectId_js_1 = require("../../common/utils/objectId.js");
const otp_js_1 = require("../../common/utils/otp.js");
const notification_service_1 = __importDefault(require("../notification/notification.service"));
const enum_1 = require("../../common/enum");
const cloud_service_1 = require("./../../common/service/cloud.service");
class PostService {
    userRepository;
    friendRequestRepository;
    postRepository;
    commentRepository;
    cloudServices;
    constructor() {
        this.cloudServices = cloud_service_1.cloudServices;
        this.userRepository = new repository_1.UserRepository();
        this.friendRequestRepository = new repository_1.FriendRequestRepository();
        this.postRepository = new repository_1.PostRepository();
        this.commentRepository = new repository_1.CommentRepository();
    }
    getPrivacy(user) {
        return {
            $or: [
                { privacy: post_enum_js_1.PostPrivacyEnum.PUBLIC },
                { privacy: post_enum_js_1.PostPrivacyEnum.ONLY_ME, createdBy: user._id },
                {
                    privacy: post_enum_js_1.PostPrivacyEnum.FRIENDS,
                    createdBy: { $in: [user._id, ...user.friends] },
                },
            ],
        };
    }
    async getPost(postId, user) {
        const post = await this.postRepository.findOne({
            filter: {
                _id: postId,
                ...this.getPrivacy(user),
            },
        });
        if (!post) {
            throw new exceptions_1.NotFoundException("Invalid Post");
        }
        return post;
    }
    async creatPost({ mentions, allowShare, content, privacy }, user, files) {
        const folderId = (0, otp_js_1.createOTP)();
        let attachments = [];
        if (mentions?.length &&
            (await this.userRepository.find({ filter: { _id: { $in: mentions } } }))
                .length != mentions?.length) {
            throw new exceptions_1.NotFoundException("Some Mentions Not Exist");
        }
        if (files?.length) {
            attachments = await this.cloudServices.uploadAssets({
                files,
                path: `Post/${folderId}`,
            });
        }
        const post = await this.postRepository.create({
            data: {
                folderId,
                mentions,
                allowShare,
                content,
                privacy,
                attachments,
                createdBy: user._id,
            },
        });
        return post;
    }
    async updatePost({ postId }, { removeMentions = [], removeAttacments = [], mentions = [], allowShare, content, privacy, }, user, files = []) {
        if (mentions?.length &&
            (await this.userRepository.find({ filter: { _id: { $in: mentions } } }))
                .length != mentions?.length) {
            throw new exceptions_1.NotFoundException("Some Mentions Not Exist");
        }
        const post = await this.postRepository.findOne({
            filter: {
                _id: postId,
                createdBy: user._id,
            },
        });
        if (!post) {
            throw new exceptions_1.NotFoundException("Invaild Post");
        }
        removeAttacments = removeAttacments.filter((ele) => post.attachments?.includes(ele));
        const postAttachmentsLength = (post.attachments?.length ?? 0) + files.length - removeAttacments.length;
        if (postAttachmentsLength > 3) {
            throw new exceptions_1.BadRequestException("Post Can Hold more than 3 files");
        }
        const postContent = content ?? post.content;
        if (!postContent && postAttachmentsLength < 1) {
            throw new exceptions_1.BadRequestException("Post Must be Has A Content");
        }
        let newAttachments = [];
        if (files.length) {
            newAttachments = await this.cloudServices.uploadAssets({
                files,
                path: `Post/${post.folderId}`,
            });
        }
        const upPost = await this.postRepository.findOneAndUpdate({
            filter: {
                _id: postId,
                createdBy: user._id,
                $expr: {
                    $lte: [
                        {
                            $size: {
                                $setUnion: [
                                    {
                                        $setDifference: ["$attachments", removeAttacments],
                                    },
                                    newAttachments,
                                ],
                            },
                        },
                        3,
                    ],
                },
            },
            update: [
                {
                    $set: {
                        content: postContent,
                        allowShare: allowShare ?? post.allowShare,
                        privacy: privacy ?? post.privacy,
                        mentions: {
                            $setUnion: [
                                {
                                    $setDifference: [
                                        "$mentions",
                                        removeMentions.map((ele) => (0, objectId_js_1.toObjectId)(ele)),
                                    ],
                                },
                                mentions.map((ele) => (0, objectId_js_1.toObjectId)(ele)),
                            ],
                        },
                        attachments: {
                            $setUnion: [
                                {
                                    $setDifference: ["$attachments", removeAttacments],
                                },
                                newAttachments,
                            ],
                        },
                    },
                },
            ],
        });
        if (!upPost) {
            if (newAttachments?.length) {
                await this.cloudServices.deleteAssets({ Keys: newAttachments });
            }
            throw new exceptions_1.BadRequestException("Invalid Post");
        }
        if (removeAttacments?.length) {
            await this.cloudServices.deleteAssets({ Keys: removeAttacments });
        }
        return upPost;
    }
    async listPosts({ limit, page, search }, user) {
        return this.postRepository.paginate({
            filter: {
                ...this.getPrivacy(user),
            },
            options: {
                populate: [
                    {
                        path: "comments",
                        match: { commentId: { $exists: false } },
                        populate: [{ path: "replies", populate: [{ path: "replies" }] }],
                    },
                ],
            },
            page,
            limit,
        });
    }
    async postReaction(user, { postId }, { emoji }) {
        const post = await this.postRepository.findOneAndUpdate({
            filter: {
                _id: postId,
                ...this.getPrivacy(user),
            },
            update: [
                {
                    $set: {
                        reactions: {
                            $let: {
                                vars: {
                                    userReactions: {
                                        $filter: {
                                            input: "$reactions",
                                            as: "item",
                                            cond: {
                                                $eq: ["$$item.createdBy", user._id],
                                            },
                                        },
                                    },
                                },
                                in: {
                                    $cond: [
                                        { $gt: [{ $size: "$$userReactions" }, 0] },
                                        {
                                            $cond: [
                                                {
                                                    $eq: [{ $first: "$$userReactions.emoji" }, emoji],
                                                },
                                                {
                                                    $filter: {
                                                        input: "$reactions",
                                                        as: "item",
                                                        cond: { $ne: ["$$item.createdBy", user._id] },
                                                    },
                                                },
                                                {
                                                    $map: {
                                                        input: "$reactions",
                                                        as: "item",
                                                        in: {
                                                            $cond: [
                                                                {
                                                                    $eq: ["$$item.createdBy", user._id],
                                                                },
                                                                {
                                                                    $mergeObjects: [
                                                                        "$$item",
                                                                        {
                                                                            emoji,
                                                                            updatedAt: "$$NOW",
                                                                        },
                                                                    ],
                                                                },
                                                                "$$item",
                                                            ],
                                                        },
                                                    },
                                                },
                                            ],
                                        },
                                        {
                                            $concatArrays: [
                                                "$reactions",
                                                [
                                                    {
                                                        createdBy: user._id,
                                                        emoji,
                                                        createdAt: "$$NOW",
                                                        updatedAt: "$$NOW",
                                                    },
                                                ],
                                            ],
                                        },
                                    ],
                                },
                            },
                        },
                    },
                },
            ],
        });
        if (!post) {
            throw new exceptions_1.NotFoundException("Invalid Post ");
        }
        return post.toJSON();
    }
    async getMyPosts({ limit, page }, user) {
        return this.postRepository.paginate({
            filter: { createdBy: user._id },
            options: { sort: { createdAt: -1 } },
            page,
            limit,
        });
    }
    async deletePost(postId, user) {
        const post = await this.postRepository.findOne({ filter: { _id: postId } });
        if (!post) {
            throw new exceptions_1.NotFoundException("Invalid Post");
        }
        if (String(post.createdBy) !== String(user._id)) {
            throw new exceptions_1.ForbiddenException("Only the post owner can delete this post");
        }
        const comments = await this.commentRepository.find({
            filter: { postId: post._id },
        });
        const keys = [
            ...(post.attachments ?? []),
            ...comments.flatMap((c) => c.attachments ?? []),
        ];
        await this.commentRepository.deleteMany({ filter: { postId: post._id } });
        await this.postRepository.deleteOne({ filter: { _id: post._id } });
        await notification_service_1.default.removeByTargets(comments.map((c) => c._id), enum_1.NotificationTargetEnum.COMMENT);
        await notification_service_1.default.removeByTargets([post._id], enum_1.NotificationTargetEnum.POST);
        if (keys.length) {
            await this.cloudServices.deleteAssets({ Keys: keys });
        }
    }
}
exports.PostService = PostService;
exports.default = new PostService();
