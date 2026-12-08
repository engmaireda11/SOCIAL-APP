"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationService = void 0;
const exceptions_1 = require("../../common/exceptions");
const repository_1 = require("../../common/repository");
const objectId_1 = require("../../common/utils/objectId");
const USER_FIELDS = "firstname lastname image";
class NotificationService {
    notificationRepository = new repository_1.NotificationRepository();
    userRepository = new repository_1.UserRepository();
    async createNotification(data) {
        if (String(data.recipientId) === String(data.senderId))
            return null;
        return await this.notificationRepository.createOne({
            data: {
                recipientId: (0, objectId_1.toObjectId)(String(data.recipientId)),
                senderId: (0, objectId_1.toObjectId)(String(data.senderId)),
                type: data.type,
                targetId: (0, objectId_1.toObjectId)(String(data.targetId)),
                targetModel: data.targetModel,
            },
        });
    }
    async send(user, body) {
        if (String(body.recipientId) === String(user._id)) {
            throw new exceptions_1.BadRequestException("You can't notify yourself");
        }
        const recipient = await this.userRepository.findOne({
            filter: { _id: body.recipientId },
        });
        if (!recipient) {
            throw new exceptions_1.NotFoundException("Recipient not found");
        }
        return await this.createNotification({ ...body, senderId: user._id });
    }
    async list(user, { page, limit, isRead, type, }) {
        const filter = { recipientId: user._id };
        if (isRead !== undefined)
            filter.isRead = isRead;
        if (type)
            filter.type = type;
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
    async sent(user, { page, limit, isRead }) {
        const filter = { senderId: user._id };
        if (isRead !== undefined)
            filter.isRead = isRead;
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
                filter: { senderId: user._id, isRead: true },
            }),
            this.notificationRepository.countDocuments({
                filter: { senderId: user._id, isRead: false },
            }),
        ]);
        return { ...list, seen, unseen };
    }
    async unreadCount(user) {
        const count = await this.notificationRepository.countDocuments({
            filter: { recipientId: user._id, isRead: false },
        });
        return { unread: count };
    }
    async getOne(user, id) {
        const notification = await this.notificationRepository.findOne({
            filter: {
                _id: id,
                $or: [{ recipientId: user._id }, { senderId: user._id }],
            },
        });
        if (!notification) {
            throw new exceptions_1.NotFoundException("Notification not found");
        }
        await notification.populate([
            { path: "senderId", select: USER_FIELDS },
            { path: "recipientId", select: USER_FIELDS },
        ]);
        return notification;
    }
    async markRead(user, id) {
        const notification = await this.notificationRepository.findOne({
            filter: { _id: id, recipientId: user._id },
        });
        if (!notification) {
            throw new exceptions_1.NotFoundException("Notification not found");
        }
        if (notification.isRead)
            return notification;
        return await this.notificationRepository.findOneAndUpdate({
            filter: { _id: notification._id },
            update: { $set: { isRead: true, readAt: new Date() } },
        });
    }
    async markUnread(user, id) {
        const notification = await this.notificationRepository.findOneAndUpdate({
            filter: { _id: id, recipientId: user._id },
            update: { $set: { isRead: false, readAt: null } },
        });
        if (!notification) {
            throw new exceptions_1.NotFoundException("Notification not found");
        }
        return notification;
    }
    async markAllRead(user) {
        const result = await this.notificationRepository.updateMany({
            filter: { recipientId: user._id, isRead: false },
            update: { $set: { isRead: true, readAt: new Date() } },
            options: {},
        });
        return { modified: result.modifiedCount };
    }
    async remove(user, id) {
        const result = await this.notificationRepository.deleteOne({
            filter: { _id: id, recipientId: user._id },
        });
        if (!result.deletedCount) {
            throw new exceptions_1.NotFoundException("Notification not found");
        }
    }
    async removeAll(user) {
        const result = await this.notificationRepository.deleteMany({
            filter: { recipientId: user._id },
        });
        return { deleted: result.deletedCount };
    }
    async removeByTargets(targetIds, targetModel) {
        if (!targetIds.length)
            return;
        await this.notificationRepository.deleteMany({
            filter: { targetId: { $in: targetIds }, targetModel },
        });
    }
}
exports.NotificationService = NotificationService;
exports.default = new NotificationService();
