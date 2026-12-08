import mongoose, { HydratedDocument } from "mongoose";
import {
  NotificationTypeEnum,
  NotificationTargetEnum,
} from "../../common/enum/index.js";
import { INotification } from "../../common/interface";
import { softDeletePlugin } from "../plugins/soft-delete.plugin.js";

const notificationSchema = new mongoose.Schema<INotification>(
  {
    recipientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: Object.values(NotificationTypeEnum),
      required: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: "targetModel",
    },
    targetModel: {
      type: String,
      enum: Object.values(NotificationTargetEnum),
      required: true,
    },
    isSeen: { type: Boolean, default: false },
    seenAt: { type: Date, default: null },
  },
  { timestamps: true, strict: true, strictQuery: true },
);

notificationSchema.index({ recipientId: 1, createdAt: -1 });

notificationSchema.index({ recipientId: 1, isSeen: 1 });
notificationSchema.plugin(softDeletePlugin);

export const NotificationModel =
  (mongoose.models.Notification as mongoose.Model<INotification>) ||
  mongoose.model<INotification>("Notification", notificationSchema);
export type HNotification = HydratedDocument<INotification>;
