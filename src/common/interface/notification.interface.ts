import mongoose from "mongoose";
import { IUser } from "./user.interface.js";
import { NotificationTypeEnum, NotificationTargetEnum } from "../enum";

export interface INotification {
  recipientId: mongoose.Types.ObjectId | IUser;
  senderId: mongoose.Types.ObjectId | IUser;
  type: NotificationTypeEnum;
  targetId: mongoose.Types.ObjectId;
  targetModel: NotificationTargetEnum;
  isSeen: boolean;
  seenAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}
