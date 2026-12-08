import mongoose, { HydratedDocument, Schema } from "mongoose";
import { EmojiEnum, PostPrivacyEnum } from "../../common/enum";
import { reactionSchema } from "./post.model.js";
import { IComment } from "../../common/interface";
import { softDeletePlugin } from "../plugins/soft-delete.plugin.js";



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

commentSchema.plugin(softDeletePlugin);


commentSchema.post("findOneAndUpdate", async function (comment: any) {
  const deletedAt = (this.getUpdate() as any)?.$set?.deletedAt;
  if (!comment || !deletedAt) return;

  const Comment = mongoose.model("Comment");
  const Notification = mongoose.model("Notification");

  const ids: any[] = [comment._id];
  let frontier: any[] = [comment._id];
  while (frontier.length) {
    const children = await Comment.find({ commentId: { $in: frontier } }).select("_id");
    frontier = children.map((c: any) => c._id);
    ids.push(...frontier);
  }

  if (ids.length > 1) {
    await Comment.updateMany({ _id: { $in: ids.slice(1) } }, { $set: { deletedAt } });
  }
  await Notification.updateMany(
    { targetModel: "Comment", targetId: { $in: ids } },
    { $set: { deletedAt } },
  );
});

export const CommentModel =
  mongoose.models.Comment || mongoose.model<IComment>("Comment", commentSchema);
export type HComment = HydratedDocument<IComment>;
