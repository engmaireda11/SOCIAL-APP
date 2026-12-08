import mongoose, { HydratedDocument, Schema } from "mongoose";
import { EmojiEnum, PostPrivacyEnum } from "../../common/enum";
import { reactionSchema } from "./post.model.js";
import { IComment } from "../../common/interface";



const commentSchema = new Schema<IComment>(
  {
    folderId :{type:Number, required:true},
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
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
   
    reactions: [reactionSchema],
    postId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Post",
        required:true
    },
      commentId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Comment",
        
    }
  },
  {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    strict: true,
    strictQuery: true,
    autoIndex: true,
  },
);

commentSchema.virtual("replies",{
  localField:"_id",
  foreignField:"commentId",
  ref:"Comment",
  justOne:true
})

export const CommentModel =
  mongoose.models.Comment || mongoose.model<IComment>("Comment", commentSchema);
export type HComment = HydratedDocument<IComment>;
