import mongoose from "mongoose";
import { IUser } from "./user.interface.js";
import { PostPrivacyEnum, EmojiEnum } from "../enum";

export interface IReaction {
  createdBy: mongoose.Types.ObjectId | IUser;
  postId: mongoose.Types.ObjectId;
  emoji: EmojiEnum;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IPost {
    folderId:number
  createdBy: mongoose.Types.ObjectId | IUser;
  content: string;
  attachments?: string[];
  allowShare?: boolean;
  sharedBy?: mongoose.Types.ObjectId | IUser;
  mentions?: mongoose.Types.ObjectId[] | IUser[];
  reactions?: IReaction[];
  privacy?: PostPrivacyEnum;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}
