import { PostPrivacyEnum } from "../../common/enum/post.enum.js";
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from "../../common/exceptions";
import { IPaginate } from "../../common/interface/paginate.interface.js";
import { IPost } from "../../common/interface/post.interface.js";
import {
  CommentRepository,
  FriendRequestRepository,
  PostRepository,
  UserRepository,
} from "../../common/repository";

import { CacheService, cacheService } from "../../common/service";
import { toObjectId } from "../../common/utils/objectId.js";
import { createOTP } from "../../common/utils/otp.js";
import { HPost } from "../../DB/models/post.model.js";
import { HUser } from "../../DB/models/user.model.js";
import notificationService from "../notification/notification.service";
import { NotificationTargetEnum } from "../../common/enum";

import {
  cloudServices,
  CloudServices,
} from "./../../common/service/cloud.service";
import {
  createPostDto,
  listPostsDto,
  postReactionDto,
  updatePostDto,
} from "./dto/post.dto.js";

export class PostService {
  private readonly userRepository: UserRepository;
  private readonly friendRequestRepository: FriendRequestRepository;
  private readonly postRepository: PostRepository;
  private readonly commentRepository: CommentRepository;
  private readonly cloudServices: CloudServices;
  constructor() {
    this.cloudServices = cloudServices;
    this.userRepository = new UserRepository();

    this.friendRequestRepository = new FriendRequestRepository();
    this.postRepository = new PostRepository();
    this.commentRepository = new CommentRepository();
  }

  getPrivacy(user: HUser) {
    return {
      $or: [
        { privacy: PostPrivacyEnum.PUBLIC },
        { privacy: PostPrivacyEnum.ONLY_ME, createdBy: user._id },
        {
          privacy: PostPrivacyEnum.FRIENDS,
          createdBy: { $in: [user._id, ...user.friends] },
        },
      ],
    };
  }
  async getPost(postId: string, user: HUser): Promise<HPost> {
    const post = await this.postRepository.findOne({
      filter: {
        _id: postId,
        ...this.getPrivacy(user),
      },
    });
    if (!post) {
      throw new NotFoundException("Invalid Post");
    }
    return post;
  }
  async creatPost(
    { mentions, allowShare, content, privacy }: createPostDto["body"],
    user: HUser,
    files?: Express.Multer.File[],
  ): Promise<IPost> {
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

  async updatePost(
    { postId }: updatePostDto["params"],
    {
      removeMentions = [],
      removeAttacments = [],
      mentions = [],
      allowShare,
      content,
      privacy,
    }: updatePostDto["body"],
    user: HUser,
    files: Express.Multer.File[] = [],
  ): Promise<IPost> {
    if (
      mentions?.length &&
      (await this.userRepository.find({ filter: { _id: { $in: mentions } } }))
        .length != mentions?.length
    ) {
      throw new NotFoundException("Some Mentions Not Exist");
    }

    const post = await this.postRepository.findOne({
      filter: {
        _id: postId,
        createdBy: user._id,
      },
    });

    if (!post) {
      throw new NotFoundException("Invaild Post");
    }

    removeAttacments = removeAttacments.filter((ele) =>
      post.attachments?.includes(ele),
    );

    const postAttachmentsLength =
      (post.attachments?.length ?? 0) + files.length - removeAttacments.length;
    if (postAttachmentsLength > 3) {
      throw new BadRequestException("Post Can Hold more than 3 files");
    }
    const postContent = content ?? post.content;
    if (!postContent && postAttachmentsLength < 1) {
      throw new BadRequestException("Post Must be Has A Content");
    }
    let newAttachments: string[] = [];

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
                    removeMentions.map((ele) => toObjectId(ele)),
                  ],
                },
                mentions.map((ele) => toObjectId(ele)),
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
      throw new BadRequestException("Invalid Post");
    }

    if (removeAttacments?.length) {
      await this.cloudServices.deleteAssets({ Keys: removeAttacments });
    }

    return upPost;
  }

  async listPosts(
    { limit, page, search }: listPostsDto["query"],
    user: HUser,
  ): Promise<IPaginate<IPost>> {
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

  async postReaction(
    user: HUser,
    { postId }: postReactionDto["params"],
    { emoji }: postReactionDto["body"],
  ): Promise<IPost> {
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
                  //check if already exist
                  $cond: [
                    { $gt: [{ $size: "$$userReactions" }, 0] },
                    //if exist
                    {
                      $cond: [
                        {
                          $eq: [{ $first: "$$userReactions.emoji" }, emoji],
                        },

                        //if same reaction remove
                        {
                          $filter: {
                            input: "$reactions",
                            as: "item",
                            cond: { $ne: ["$$item.createdBy", user._id] },
                          },
                        },

                        //else change reaction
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
                    //else not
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
      throw new NotFoundException("Invalid Post ");
    }

    return post.toJSON();
  }

  async getMyPosts(
    { limit, page }: listPostsDto["query"],
    user: HUser,
  ): Promise<IPaginate<IPost>> {
    return this.postRepository.paginate({
      filter: { createdBy: user._id },
      options: { sort: { createdAt: -1 } },
      page,
      limit,
    });
  }


  async deletePost(postId: string, user: HUser): Promise<void> {
    const post = await this.postRepository.findOne({ filter: { _id: postId } });
    if (!post) {
      throw new NotFoundException("Invalid Post");
    }
    if (String(post.createdBy) !== String(user._id)) {
      throw new ForbiddenException("Only the post owner can delete this post");
    }

    const comments = await this.commentRepository.find({
      filter: { postId: post._id } as any,
    });
    const keys: string[] = [
      ...(post.attachments ?? []),
      ...comments.flatMap((c) => c.attachments ?? []),
    ];

    await this.commentRepository.deleteMany({ filter: { postId: post._id } as any });
    await this.postRepository.deleteOne({ filter: { _id: post._id } });
        await notificationService.removeByTargets(
      comments.map((c) => c._id),
      NotificationTargetEnum.COMMENT,
    );
    await notificationService.removeByTargets(
      [post._id],
      NotificationTargetEnum.POST,
    );

    if (keys.length) {
      await this.cloudServices.deleteAssets({ Keys: keys });
    }
  }
  // async  removePostReaction (user:HUser,{postId}:postReactionDto['query'],{emoji}:postReactionDto['body']):Promise<IPost>{

  //   const post = await this.postRepository.findOneAndUpdate({
  //     filter:{
  //       _id:postId,
  //       ...this.getPrivacy(user),
  //       "reactions.createdBy":user._id,
  //       "reactions.emoji":emoji
  //     },
  //     update:{
  //       $pull:{
  //         reactions:{createdBy:user._id}
  //       }

  //     }
  //   })

  //   if(!post){
  //     throw new NotFoundException("Invalid Post ")
  //   }

  //   return post.toJSON()

  // }
  // async changePostReaction (user:HUser,{postId}:postReactionDto['query'],{emoji}:postReactionDto['body']):Promise<IPost>{

  //   const post = await this.postRepository.findOneAndUpdate({
  //     filter:{
  //       _id:postId,
  //       ...this.getPrivacy(user),
  //       "reactions.createdBy":user._id,
  //       "reactions.emoji":emoji
  //     },
  //     update:{
  //       $pull:{
  //         reactions:{createdBy:user._id}
  //       }

  //     }
  //   })

  //   if(!post){
  //     throw new NotFoundException("Invalid Post ")
  //   }

  //   return post.toJSON()

  // }
}

export default new PostService();
