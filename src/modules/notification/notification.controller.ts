import { Request, Router } from "express";
import { authentication, responseFormatter, validation } from "../../middleware";
import notificationService from "./notification.service";
import * as validators from "./notification.validation";

const router = Router({ strict: true, caseSensitive: true });

router.use(authentication());


router.post(
  "/",
  validation(validators.createNotification),
  responseFormatter(async (req: Request) => {
    const data = await notificationService.send(req.user, req.validate.data.body);
    return { data };
  }),
);


router.get(
  "/",
  validation(validators.listNotifications),
  responseFormatter(async (req: Request) => {
    const data = await notificationService.list(req.user, req.validate.data.query);
    return { data };
  }),
);

router.get(
  "/sent",
  validation(validators.listSent),
  responseFormatter(async (req: Request) => {
    const data = await notificationService.sent(req.user, req.validate.data.query);
    return { data };
  }),
);

router.get(
  "/unread-count",
  responseFormatter(async (req: Request) => {
    const data = await notificationService.unreadCount(req.user);
    return { data };
  }),
);

 
router.patch(
  "/read-all",
  responseFormatter(async (req: Request) => {
    const data = await notificationService.markAllRead(req.user);
    return { data };
  }),
);
 
router.delete(
  "/",
  responseFormatter(async (req: Request) => {
    const data = await notificationService.removeAll(req.user);
    return { data };
  }),
);

 
router.get(
  "/:notificationId",
  validation(validators.notificationIdParam),
  responseFormatter(async (req: Request) => {
    const data = await notificationService.getOne(
      req.user,
      req.validate.data.params.notificationId,
    );
    return { data };
  }),
);

router.patch(
  "/:notificationId/read",
  validation(validators.notificationIdParam),
  responseFormatter(async (req: Request) => {
    const data = await notificationService.markRead(
      req.user,
      req.validate.data.params.notificationId,
    );
    return { data };
  }),
);

router.patch(
  "/:notificationId/unread",
  validation(validators.notificationIdParam),
  responseFormatter(async (req: Request) => {
    const data = await notificationService.markUnread(
      req.user,
      req.validate.data.params.notificationId,
    );
    return { data };
  }),
);

router.delete(
  "/:notificationId",
  validation(validators.notificationIdParam),
  responseFormatter(async (req: Request) => {
    await notificationService.remove(
      req.user,
      req.validate.data.params.notificationId,
    );
    return {};
  }),
);

export default router;