import mongoose, { HydratedDocument, Schema } from "mongoose";
import { IPost, IReaction } from "../../common/interface/post.interface.js";
import { EmojiEnum, PostPrivacyEnum } from "../../common/enum";

export const reactionSchema = new Schema<IReaction>(
  {
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
      required: true,
    },
    emoji: {
      type: Number,
      enum: EmojiEnum,
      required: true,
      default: EmojiEnum.LIKE,
    },
  },
  {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    strict: true,
    strictQuery: true,
    autoIndex: true,
  }
);

const postSchema = new Schema<IPost>(
  {
    folderId :{type:Number, required:true},
    sharedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    mentions: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    attachments: [{ type: String }],
    content: {
      type: String,
      minLength: 5,
      maxLength: 5000,
      required: function (this) {
        return !this.attachments || this.attachments.length === 0;
      },
    },
    allowShare: { type: Boolean, default: true },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    privacy: {
      type: Number,
      enum: PostPrivacyEnum,
      default: PostPrivacyEnum.PUBLIC,
    },
    reactions: [reactionSchema],
  },
  {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    strict: true,
    strictQuery: true,
    autoIndex: true,
  },
)

postSchema.virtual("comments", {
  ref: "Comment",
  localField: "_id",
  foreignField: "postId",
  justOne: true,
});

export const PostModel =
  mongoose.models.Post || mongoose.model<IPost>("Post", postSchema);
export type HPost = HydratedDocument<IPost>;
