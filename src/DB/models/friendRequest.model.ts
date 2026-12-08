import mongoose, { HydratedDocument } from "mongoose";
import { IFriendRequest } from "./../../common/interface";
import { FriendRequestEnum } from "../../common/enum/user.enum.js";

const friendRequestSchema = new mongoose.Schema<IFriendRequest>(
  {
    note: { type: String ,minLength: 5, maxLength: 5000 },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status:{type:Number,enum:FriendRequestEnum,default:FriendRequestEnum.PENDING}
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

export const FriendRequestModel =
  mongoose.models.FriendRequest ||
  mongoose.model<IFriendRequest>("FriendRequest", friendRequestSchema);
export type HFriendRequest = HydratedDocument<IFriendRequest>;
