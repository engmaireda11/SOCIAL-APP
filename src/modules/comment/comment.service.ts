import { PostPrivacyEnum } from "../../common/enum";
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from "../../common/exceptions/index.js";
import { IPaginate } from "../../common/interface/paginate.interface.js";
import { IComment } from "../../common/interface";
import {
  FriendRequestRepository,
  CommentRepository,
  UserRepository,
  PostRepository,
} from "../../common/repository/index.js";

import { CacheService, cacheService } from "../../common/service/index.js";
import { toObjectId } from "../../common/utils/objectId.js";
import { createOTP } from "../../common/utils/otp.js";
import { HUser } from "../../DB/models/user.model.js";
import notificationService from "../notification/notification.service.js";
import {
  NotificationTargetEnum,
  NotificationTypeEnum,
} from "../../common/enum";

import {
  cloudServices,
  CloudServices,
} from "../../common/service/cloud.service.js";
// import {
//
//   listCommentsDto,
//   CommentReactionDto,
//   updateCommentDto,
// } from "./dto/comment.dto.js";
import { createCommentDto, createReplyDto } from "./dto/comment.dto.js";
import postService, { PostService } from "../post/post.service.js";
import { randomUUID } from "node:crypto";

export class CommentService {
  private userRepository: UserRepository;
  private friendRequestRepository: FriendRequestRepository;
  private commentRepository: CommentRepository;
  private postRepository: PostRepository;
  private postService: PostService;

  private cloudServices: CloudServices;
  constructor() {
    this.cloudServices = cloudServices;
    this.postService = postService;
    this.userRepository = new UserRepository();
    this.postRepository = new PostRepository();

    this.friendRequestRepository = new FriendRequestRepository();
    this.commentRepository = new CommentRepository();
  }

  async creatComment(
    { postId, mentions, content }: createCommentDto["body"],
    user: HUser,
    files?: Express.Multer.File[],
  ): Promise<IComment> {
    const folderId = createOTP();
    let attachments: string[] = [];
    const post = await this.postService.getPost(postId, user);
    if (
      mentions?.length &&
      (await this.userRepository.find({ filter: { _id: { $in: mentions } } }))
        .length != mentions?.length
    ) {
      throw new NotFoundException("Some Mentions Not Exist");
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

        
    await notificationService
      .createNotification({
        recipientId: post.createdBy as any,
        senderId: user._id,
        type: NotificationTypeEnum.POST_COMMENT,
        targetId: comment._id,
        targetModel: NotificationTargetEnum.COMMENT,
      })
      .catch(() => null);

    return comment.toJSON();
  }
  async creatReply(
    { commentId, postId, mentions, content }: createReplyDto["body"],
    user: HUser,
    files?: Express.Multer.File[],
  ): Promise<IComment> {
    const parentComment = await this.commentRepository.findOne({
      filter: {
        _id: commentId,
      },
      options: {
        lean: false,
        populate: [
          { path: "postId", match: { ...postService.getPrivacy(user) } },
        ],
      },
    });

    if (!parentComment?.postId) {
      throw new NotFoundException("Invaild matching Comment");
    }

        if (String((parentComment.postId as any)._id) !== String(postId)) {
      throw new BadRequestException("Comment does not belong to this post");
    }

    const folderId = createOTP();
    let attachments: string[] = [];

    if (
      mentions?.length &&
      (await this.userRepository.find({ filter: { _id: { $in: mentions } } }))
        .length != mentions?.length
    ) {
      throw new NotFoundException("Some Mentions Not Exist");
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
    
    await notificationService
      .createNotification({
        recipientId: parentComment.createdBy as any,
        senderId: user._id,
        type: NotificationTypeEnum.COMMENT_REPLY,
        targetId: comment._id,
        targetModel: NotificationTargetEnum.COMMENT,
      })
      .catch(() => null);

    return comment.toJSON();
  }

  async getPostComments(
    postId: string,
    { page, limit }: { page: number; limit: number },
    user: HUser,
  ) {
    await this.postService.getPost(postId, user);
    return await this.commentRepository.paginate({
      filter: { postId: toObjectId(postId), commentId: { $exists: false } },
      options: { sort: { createdAt: 1 } },
      page,
      limit,
    });
  }

  async getComment(commentId: string, user: HUser) {
    const comment = await this.commentRepository.findOne({
      filter: { _id: commentId },
    });
    if (!comment) {
      throw new NotFoundException("Invalid Comment");
    }
    await this.postService.getPost(String(comment.postId), user);
    return comment;
  }

async updateComment(
    commentId: string,
    {
      content,
      mentions = [],
      removeMentions = [],
      removeAttachments = [],
    }: {
      content?: string | undefined;
      mentions?: string[] | undefined;
      removeMentions?: string[] | undefined;
      removeAttachments?: string[] | undefined;
    },
    user: HUser,
    files: Express.Multer.File[] = [],
  ) {
    const comment = await this.commentRepository.findOne({
      filter: { _id: commentId },
    });
    if (!comment) {
      throw new NotFoundException("Invalid Comment");
    }
    if (String(comment.createdBy) !== String(user._id)) {
      throw new ForbiddenException("Only the comment owner can update it");
    }

    if (
      mentions.length &&
      (await this.userRepository.find({ filter: { _id: { $in: mentions } } }))
        .length != mentions.length
    ) {
      throw new NotFoundException("Some Mentions Not Exist");
    }

    const oldAttachments: string[] = comment.attachments ?? [];
    const toRemove = removeAttachments.filter((k) =>
      oldAttachments.includes(k),
    );
    const keptAttachments = oldAttachments.filter((k) => !toRemove.includes(k));

    if (keptAttachments.length + files.length > 3) {
      throw new BadRequestException("Comment can't hold more than 3 files");
    }

    const finalContent = content ?? comment.content;
    if (!finalContent && keptAttachments.length + files.length < 1) {
      throw new BadRequestException("Comment must have content or attachments");
    }

    let newAttachments: string[] = [];
    if (files.length) {
      const post = await this.postRepository.findOne({
        filter: { _id: comment.postId } as any,
      });
      if (!post) {
        throw new NotFoundException("Invalid Post");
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
          .map((m: any) => String(m))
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
          mentions: finalMentions.map((id) => toObjectId(id)),
        },
      } as any,
    });

    if (!updated) {
      if (newAttachments.length) {
        await this.cloudServices.deleteAssets({ Keys: newAttachments });
      }
      throw new BadRequestException("Invalid Comment");
    }

    if (toRemove.length) {
      await this.cloudServices.deleteAssets({ Keys: toRemove });
    }

    return updated;
  }

  async deleteComment(commentId: string, user: HUser): Promise<void> {
    const comment = await this.commentRepository.findOne({
      filter: { _id: commentId },
    });
    if (!comment) {
      throw new NotFoundException("Invalid Comment");
    }

    const post = await this.postRepository.findOne({
      filter: { _id: comment.postId },
    });
    const isCommentOwner = String(comment.createdBy) === String(user._id);
    const isPostOwner = !!post && String(post.createdBy) === String(user._id);
    if (!isCommentOwner && !isPostOwner) {
      throw new ForbiddenException(
        "Only the comment owner or the post owner can delete this comment",
      );
    }

    const ids: any[] = [comment._id];
    const keys: string[] = [...(comment.attachments ?? [])];
    let frontier: any[] = [comment._id];
    while (frontier.length) {
      const children = await this.commentRepository.find({
        filter: { commentId: { $in: frontier } } as any,
      });
      frontier = children.map((c) => c._id);
      ids.push(...frontier);
      keys.push(...children.flatMap((c) => c.attachments ?? []));
    }

    await this.commentRepository.deleteMany({ filter: { _id: { $in: ids } } });
     await notificationService.removeByTargets(ids, NotificationTargetEnum.COMMENT);

    if (keys.length) {
      await this.cloudServices.deleteAssets({ Keys: keys });
    }
  }

  async getReplies(
    commentId: string,
    { page, limit }: { page: number; limit: number },
    user: HUser,
  ) {
    const parent = await this.commentRepository.findOne({
      filter: { _id: commentId },
    });
    if (!parent) {
      throw new NotFoundException("Invalid Comment");
    }
    await this.postService.getPost(String(parent.postId), user); // privacy
    return await this.commentRepository.paginate({
      filter: { commentId: parent._id } as any,
      options: { sort: { createdAt: 1 } },
      page,
      limit,
    });
  }
}

export default new CommentService();
