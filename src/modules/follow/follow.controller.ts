import { Request, Router } from 'express';
import { authentication, responseFormatter, validation } from '../../middleware';
import followService from './follow.service';
import * as validators from './follow.validation';

const router = Router({ strict: true, caseSensitive: true });

router.use(authentication()); 


router.get(
  '/requests',
  validation(validators.paginationQuery),
  responseFormatter(async (req: Request) => {
    const { page, limit } = req.validate.data.query;
    return { data: await followService.incomingRequests(req.user, { page, limit }) };
  }),
);

router.patch(
  '/requests/:followId',
  validation(validators.respondRequest),
  responseFormatter(async (req: Request) => {
    const { followId } = req.validate.data.params;
    const { action } = req.validate.data.body;
    return { data: await followService.respond(req.user, followId, action) };
  }),
);

router.get(
  '/:userId/followers',
  validation(validators.userList),
  responseFormatter(async (req: Request) => {
    const { userId } = req.validate.data.params;
    const { page, limit } = req.validate.data.query;
    return { data: await followService.followers(req.user, userId, { page, limit }) };
  }),
);

router.get(
  '/:userId/following',
  validation(validators.userList),
  responseFormatter(async (req: Request) => {
    const { userId } = req.validate.data.params;
    const { page, limit } = req.validate.data.query;
    return { data: await followService.following(req.user, userId, { page, limit }) };
  }),
);

router.post(
  '/:userId',
  validation(validators.userIdParam),
  responseFormatter(async (req: Request) => {
    const data = await followService.follow(req.user, req.validate.data.params.userId);
    return { status: 201, data };
  }),
);

router.delete(
  '/:userId',
  validation(validators.userIdParam),
  responseFormatter(async (req: Request) => {
    await followService.unfollow(req.user, req.validate.data.params.userId);
    return {};
  }),
);

export default router;