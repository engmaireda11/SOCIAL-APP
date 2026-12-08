import { z } from "zod";
import {
  LangguageEnum,
  NotificationTargetEnum,
  NotificationTypeEnum,
} from "../../common/enum";
import { generalValidationFields } from "../../common/utils/validation.js";

const pagination = {
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(10),
};

const isSeenQuery = z
  .enum(["true", "false"])
  .transform((v) => v === "true")
  .optional();

export const createNotification = (lang: LangguageEnum) => {
  return z.object({
    body: z.strictObject({
      recipientId: generalValidationFields.id(lang),
      type: z.enum(NotificationTypeEnum),
      targetId: generalValidationFields.id(lang),
      targetModel: z.enum(NotificationTargetEnum),
    }),
  });
};

export const listNotifications = (lang: LangguageEnum) => {
  return z.object({
    query: z.strictObject({
      ...pagination,
      isSeen: isSeenQuery,
      type: z.enum(NotificationTypeEnum).optional(),
    }),
  });
};

export const listSent = (lang: LangguageEnum) => {
  return z.object({
    query: z.strictObject({
      ...pagination,
      isSeen: isSeenQuery,
    }),
  });
};

export const notificationIdParam = (lang: LangguageEnum) => {
  return z.object({
    params: z.strictObject({
      notificationId: generalValidationFields.id(lang),
    }),
  });
};
