"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationIdParam = exports.listSent = exports.listNotifications = exports.createNotification = void 0;
const zod_1 = require("zod");
const enum_1 = require("../../common/enum");
const validation_js_1 = require("../../common/utils/validation.js");
const pagination = {
    page: zod_1.z.coerce.number().min(1).default(1),
    limit: zod_1.z.coerce.number().min(1).max(50).default(10),
};
const isSeenQuery = zod_1.z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional();
const createNotification = (lang) => {
    return zod_1.z.object({
        body: zod_1.z.strictObject({
            recipientId: validation_js_1.generalValidationFields.id(lang),
            type: zod_1.z.enum(enum_1.NotificationTypeEnum),
            targetId: validation_js_1.generalValidationFields.id(lang),
            targetModel: zod_1.z.enum(enum_1.NotificationTargetEnum),
        }),
    });
};
exports.createNotification = createNotification;
const listNotifications = (lang) => {
    return zod_1.z.object({
        query: zod_1.z.strictObject({
            ...pagination,
            isSeen: isSeenQuery,
            type: zod_1.z.enum(enum_1.NotificationTypeEnum).optional(),
        }),
    });
};
exports.listNotifications = listNotifications;
const listSent = (lang) => {
    return zod_1.z.object({
        query: zod_1.z.strictObject({
            ...pagination,
            isSeen: isSeenQuery,
        }),
    });
};
exports.listSent = listSent;
const notificationIdParam = (lang) => {
    return zod_1.z.object({
        params: zod_1.z.strictObject({
            notificationId: validation_js_1.generalValidationFields.id(lang),
        }),
    });
};
exports.notificationIdParam = notificationIdParam;
