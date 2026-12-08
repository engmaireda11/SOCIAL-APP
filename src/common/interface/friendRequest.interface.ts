import mongoose from "mongoose";
import { IUser } from "./index.js";
import { FriendRequestEnum } from "../enum/user.enum.js";



export interface IFriendRequest {
  senderId: mongoose.Types.ObjectId |IUser;
  receiverId: mongoose.Types.ObjectId |IUser;
  createdAt?: Date;
  updatedAt?: Date;
  note?: string;
  status:FriendRequestEnum
}