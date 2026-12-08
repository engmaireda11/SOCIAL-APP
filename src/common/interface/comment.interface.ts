import mongoose from "mongoose";
import { IUser } from "./user.interface.js";
import { PostPrivacyEnum, EmojiEnum } from "../enum";
import { IPost, IReaction } from "./post.interface.js";


export interface IComment {
    folderId:number
  createdBy: mongoose.Types.ObjectId | IUser;
  content: string;
  attachments?: string[];
  mentions?: mongoose.Types.ObjectId[] | IUser[];
  postId?: mongoose.Types.ObjectId[] | IPost[];
  commentId?: mongoose.Types.ObjectId[] | IComment[];
  reactions?: IReaction[];
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}
