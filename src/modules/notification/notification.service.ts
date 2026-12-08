import mongoose from "mongoose";
import {
  NotificationTargetEnum,
  NotificationTypeEnum,
} from "../../common/enum";
import {
  BadRequestException,
  NotFoundException,
} from "../../common/exceptions";
import {
  NotificationRepository,
  UserRepository,
} from "../../common/repository";
import { toObjectId } from "../../common/utils/objectId";
import { HUser } from "../../DB/models";

type PageQuery = { page: number; limit: number };
const USER_FIELDS = "firstname lastname image";

export class NotificationService {
  private readonly notificationRepository = new NotificationRepository();
  private readonly userRepository = new UserRepository();

  async createNotification(data: {
    recipientId: string | mongoose.Types.ObjectId;
    senderId: string | mongoose.Types.ObjectId;
    type: NotificationTypeEnum;
    targetId: string | mongoose.Types.ObjectId;
    targetModel: NotificationTargetEnum;
  }) {
  
    if (String(data.recipientId) === String(data.senderId)) return null;

    return await this.notificationRepository.createOne({
      data: {
        recipientId: toObjectId(String(data.recipientId)),
        senderId: toObjectId(String(data.senderId)),
        type: data.type,
        targetId: toObjectId(String(data.targetId)),
        targetModel: data.targetModel,
      },
    });
  }


  async send(
    user: HUser,
    body: {
      recipientId: string;
      type: NotificationTypeEnum;
      targetId: string;
      targetModel: NotificationTargetEnum;
    },
  ) {
    if (String(body.recipientId) === String(user._id)) {
      throw new BadRequestException("You can't notify yourself");
    }
    const recipient = await this.userRepository.findOne({
      filter: { _id: body.recipientId },
    });
    if (!recipient) {
      throw new NotFoundException("Recipient not found");
    }
    return await this.createNotification({ ...body, senderId: user._id });
  }


  async list( 
    user: HUser,
    {
      page,
      limit,
      isSeen,
      type,
    }: PageQuery & { isSeen?: boolean | undefined; type?: NotificationTypeEnum | undefined },
  ) {
    const filter: any = { recipientId: user._id };
    if (isSeen !== undefined) filter.isSeen = isSeen;
    if (type) filter.type = type;

    return await this.notificationRepository.paginate({
      filter,
      options: {
        sort: { createdAt: -1 },
        populate: [{ path: "senderId", select: USER_FIELDS }],
      },
      page,
      limit,
    });
  }

  async sent(
    user: HUser,
    { page, limit, isSeen }: PageQuery & { isSeen?: boolean | undefined },
  ) {
    const filter: any = { senderId: user._id };
    if (isSeen !== undefined) filter.isSeen = isSeen;

    const [list, seen, unseen] = await Promise.all([
      this.notificationRepository.paginate({
        filter,
        options: {
          sort: { createdAt: -1 },
          populate: [{ path: "recipientId", select: USER_FIELDS }],
        },
        page,
        limit,
      }),
      this.notificationRepository.countDocuments({
        filter: { senderId: user._id, isSeen: true },
      }),
      this.notificationRepository.countDocuments({
        filter: { senderId: user._id, isSeen: false },
      }),
    ]);

    return { ...list, seen, unseen };
  }

  async unreadCount(user: HUser) {
    const count = await this.notificationRepository.countDocuments({
      filter: { recipientId: user._id, isSeen: false },
    });
    return { unread: count };
  }

 
  async getOne(user: HUser, id: string) {
    const notification = await this.notificationRepository.findOne({
      filter: {
        _id: id,
        $or: [{ recipientId: user._id }, { senderId: user._id }],
      },
    });
    if (!notification) {
      throw new NotFoundException("Notification not found");
    }
    await notification.populate([
      { path: "senderId", select: USER_FIELDS },
      { path: "recipientId", select: USER_FIELDS },
    ]);
    return notification;
  }


  async markRead(user: HUser, id: string) {
    const notification = await this.notificationRepository.findOne({
      filter: { _id: id, recipientId: user._id },
    });
    if (!notification) {
      throw new NotFoundException("Notification not found");
    }
    if (notification.isSeen) return notification;  

    return await this.notificationRepository.findOneAndUpdate({
      filter: { _id: notification._id },
      update: { $set: { isSeen: true, seenAt: new Date() } },
    });
  }

  async markUnread(user: HUser, id: string) {
    const notification = await this.notificationRepository.findOneAndUpdate({
      filter: { _id: id, recipientId: user._id },
      update: { $set: { isSeen: false, seenAt: null } },
    });
    if (!notification) {
      throw new NotFoundException("Notification not found");
    }
    return notification;
  }

  async markAllRead(user: HUser) {
    const result = await this.notificationRepository.updateMany({
      filter: { recipientId: user._id, isSeen: false },
      update: { $set: { isSeen: true, seenAt: new Date() } },
      options: {},
    });
    return { modified: result.modifiedCount };
  }

 

  async remove(user: HUser, id: string) {
    const notification = await this.notificationRepository.findOneAndUpdate({
      filter: { _id: id, recipientId: user._id },
      update: { $set: { deletedAt: new Date() } },
    });
    if (!notification) {
      throw new NotFoundException("Notification not found");
    }
  }

  async removeAll(user: HUser) {
    const result = await this.notificationRepository.updateMany({
      filter: { recipientId: user._id },
      update: { $set: { deletedAt: new Date() } },
      options: {},
    });
    return { deleted: result.modifiedCount };
  }
}

export default new NotificationService();