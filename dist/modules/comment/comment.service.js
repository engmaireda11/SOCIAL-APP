"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentService = void 0;
const index_js_1 = require("../../common/exceptions/index.js");
const index_js_2 = require("../../common/repository/index.js");
const objectId_js_1 = require("../../common/utils/objectId.js");
const otp_js_1 = require("../../common/utils/otp.js");
const notification_service_js_1 = __importDefault(require("../notification/notification.service.js"));
const enum_1 = require("../../common/enum");
const cloud_service_js_1 = require("../../common/service/cloud.service.js");
const post_service_js_1 = __importDefault(require("../post/post.service.js"));
class CommentService {
    userRepository;
    friendRequestRepository;
    commentRepository;
    postRepository;
    postService;
    cloudServices;
    constructor() {
        this.cloudServices = cloud_service_js_1.cloudServices;
        this.postService = post_service_js_1.default;
        this.userRepository = new index_js_2.UserRepository();
        this.postRepository = new index_js_2.PostRepository();
        this.friendRequestRepository = new index_js_2.FriendRequestRepository();
        this.commentRepository = new index_js_2.CommentRepository();
    }
    async creatComment({ postId, mentions, content }, user, files) {
        const folderId = (0, otp_js_1.createOTP)();
        let attachments = [];
        const post = await this.postService.getPost(postId, user);
        if (mentions?.length &&
            (await this.userRepository.find({ filter: { _id: { $in: mentions } } }))
                .length != mentions?.length) {
            throw new index_js_1.NotFoundException("Some Mentions Not Exist");
        }
        if (files?.length) {
            attachments = await this.cloudServices.uploadAssets({
                files,
                path: `Post/${post.folderId}/Comment/${folderId}`,
            });
        }
        const comment = await this.commentRepository.create({
            data: {
                folderId,
                mentions,
                content,
                postId,
                attachments,
                createdBy: user._id,
            },
        });
        await notification_service_js_1.default
            .createNotification({
            recipientId: post.createdBy,
            senderId: user._id,
            type: enum_1.NotificationTypeEnum.POST_COMMENT,
            targetId: comment._id,
            targetModel: enum_1.NotificationTargetEnum.COMMENT,
        })
            .catch(() => null);
        return comment.toJSON();
    }
    async creatReply({ commentId, postId, mentions, content }, user, files) {
        const parentComment = await this.commentRepository.findOne({
            filter: {
                _id: commentId,
            },
            options: {
                lean: false,
                populate: [
                    { path: "postId", match: { ...post_service_js_1.default.getPrivacy(user) } },
                ],
            },
        });
        if (!parentComment?.postId) {
            throw new index_js_1.NotFoundException("Invaild matching Comment");
        }
        if (String(parentComment.postId._id) !== String(postId)) {
            throw new index_js_1.BadRequestException("Comment does not belong to this post");
        }
        const folderId = (0, otp_js_1.createOTP)();
        let attachments = [];
        if (mentions?.length &&
            (await this.userRepository.find({ filter: { _id: { $in: mentions } } }))
                .length != mentions?.length) {
            throw new index_js_1.NotFoundException("Some Mentions Not Exist");
        }
        if (files?.length) {
            attachments = await this.cloudServices.uploadAssets({
                files,
                path: `Post/${postId.toString()}/Comment/${parentComment.folderId}`,
            });
        }
        const comment = await this.commentRepository.create({
            data: {
                folderId,
                mentions,
                commentId,
                content,
                postId,
                attachments,
                createdBy: user._id,
            },
        });
        await notification_service_js_1.default
            .createNotification({
            recipientId: parentComment.createdBy,
            senderId: user._id,
            type: enum_1.NotificationTypeEnum.COMMENT_REPLY,
            targetId: comment._id,
            targetModel: enum_1.NotificationTargetEnum.COMMENT,
        })
            .catch(() => null);
        return comment.toJSON();
    }
    async getPostComments(postId, { page, limit }, user) {
        await this.postService.getPost(postId, user);
        return await this.commentRepository.paginate({
            filter: { postId: (0, objectId_js_1.toObjectId)(postId), commentId: { $exists: false } },
            options: { sort: { createdAt: 1 } },
            page,
            limit,
        });
    }
    async getComment(commentId, user) {
        const comment = await this.commentRepository.findOne({
            filter: { _id: commentId },
        });
        if (!comment) {
            throw new index_js_1.NotFoundException("Invalid Comment");
        }
        await this.postService.getPost(String(comment.postId), user);
        return comment;
    }
    async updateComment(commentId, { content, mentions = [], removeMentions = [], removeAttachments = [], }, user, files = []) {
        const comment = await this.commentRepository.findOne({
            filter: { _id: commentId },
        });
        if (!comment) {
            throw new index_js_1.NotFoundException("Invalid Comment");
        }
        if (String(comment.createdBy) !== String(user._id)) {
            throw new index_js_1.ForbiddenException("Only the comment owner can update it");
        }
        if (mentions.length &&
            (await this.userRepository.find({ filter: { _id: { $in: mentions } } }))
                .length != mentions.length) {
            throw new index_js_1.NotFoundException("Some Mentions Not Exist");
        }
        const oldAttachments = comment.attachments ?? [];
        const toRemove = removeAttachments.filter((k) => oldAttachments.includes(k));
        const keptAttachments = oldAttachments.filter((k) => !toRemove.includes(k));
        if (keptAttachments.length + files.length > 3) {
            throw new index_js_1.BadRequestException("Comment can't hold more than 3 files");
        }
        const finalContent = content ?? comment.content;
        if (!finalContent && keptAttachments.length + files.length < 1) {
            throw new index_js_1.BadRequestException("Comment must have content or attachments");
        }
        let newAttachments = [];
        if (files.length) {
            const post = await this.postRepository.findOne({
                filter: { _id: comment.postId },
            });
            if (!post) {
                throw new index_js_1.NotFoundException("Invalid Post");
            }
            newAttachments = await this.cloudServices.uploadAssets({
                files,
                path: `Post/${post.folderId}/Comment/${comment.folderId}`,
            });
        }
        const removeSet = removeMentions.map(String);
        const finalMentions = [
            ...new Set([
                ...(comment.mentions ?? [])
                    .map((m) => String(m))
                    .filter((id) => !removeSet.includes(id)),
                ...mentions,
            ]),
        ];
        const updated = await this.commentRepository.findOneAndUpdate({
            filter: { _id: commentId, createdBy: user._id },
            update: {
                $set: {
                    ...(finalContent ? { content: finalContent } : {}),
                    attachments: [...keptAttachments, ...newAttachments],
                    mentions: finalMentions.map((id) => (0, objectId_js_1.toObjectId)(id)),
                },
            },
        });
        if (!updated) {
            if (newAttachments.length) {
                await this.cloudServices.deleteAssets({ Keys: newAttachments });
            }
            throw new index_js_1.BadRequestException("Invalid Comment");
        }
        if (toRemove.length) {
            await this.cloudServices.deleteAssets({ Keys: toRemove });
        }
        return updated;
    }
    async deleteComment(commentId, user) {
        const comment = await this.commentRepository.findOne({
            filter: { _id: commentId },
        });
        if (!comment) {
            throw new index_js_1.NotFoundException("Invalid Comment");
        }
        const post = await this.postRepository.findOne({
            filter: { _id: comment.postId },
        });
        const isCommentOwner = String(comment.createdBy) === String(user._id);
        const isPostOwner = !!post && String(post.createdBy) === String(user._id);
        if (!isCommentOwner && !isPostOwner) {
            throw new index_js_1.ForbiddenException("Only the comment owner or the post owner can delete this comment");
        }
        const ids = [comment._id];
        const keys = [...(comment.attachments ?? [])];
        let frontier = [comment._id];
        while (frontier.length) {
            const children = await this.commentRepository.find({
                filter: { commentId: { $in: frontier } },
            });
            frontier = children.map((c) => c._id);
            ids.push(...frontier);
            keys.push(...children.flatMap((c) => c.attachments ?? []));
        }
        await this.commentRepository.deleteMany({ filter: { _id: { $in: ids } } });
        await notification_service_js_1.default.removeByTargets(ids, enum_1.NotificationTargetEnum.COMMENT);
        if (keys.length) {
            await this.cloudServices.deleteAssets({ Keys: keys });
        }
    }
    async getReplies(commentId, { page, limit }, user) {
        const parent = await this.commentRepository.findOne({
            filter: { _id: commentId },
        });
        if (!parent) {
            throw new index_js_1.NotFoundException("Invalid Comment");
        }
        await this.postService.getPost(String(parent.postId), user);
        return await this.commentRepository.paginate({
            filter: { commentId: parent._id },
            options: { sort: { createdAt: 1 } },
            page,
            limit,
        });
    }
}
exports.CommentService = CommentService;
exports.default = new CommentService();
