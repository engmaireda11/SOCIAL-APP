import { Router, Request, Response, NextFunction } from "express";
import {
  authentication,
  responseFormatter,
  uploadMiddleware,
  validation,
} from "../../middleware";
import CommentService from "./comment.service.js";

import * as validators from "./comment.validation";
import { fileValidation, localFileUpload } from "../../common/utils/index.js";
import { IPost } from "../../common/interface/post.interface.js";
import { IResponse } from "../../common/interface/response.interface.js";
// import {
//   
//   listCommentsDto,
//   CommentReactionDto,
//   updateCommentDto,
// } from "./dto/comment.dto.js";
import {
  createCommentDto,

} from "./dto/comment.dto.js";
import { IPaginate } from "../../common/interface/paginate.interface.js";
import { IComment } from "../../common/interface/comment.interface.js";

const router = Router({ caseSensitive: true, strict: true });

router.post(
  "/",
  authentication(),
  uploadMiddleware({
    multerMiddleware: localFileUpload({}).array("attachments", 3),
    validation: fileValidation.image,
    isRequird: false,
  }),
  validation(validators.createComment),
  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<IComment>> => {
      const comment = await CommentService.creatComment(
        req.validate.data.body,
        req.user,
        req.files as Express.Multer.File[],
      );
      return { data: comment };
    },
  ),
);
router.post(
  "/reply",
  authentication(),
  uploadMiddleware({
    multerMiddleware: localFileUpload({}).array("attachments", 3),
    validation: fileValidation.image,
    isRequird: false,
  }),
  validation(validators.createReply),
  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<IComment>> => {
      const comment = await CommentService.creatReply(
        req.validate.data.body,
        req.user,
        req.files as Express.Multer.File[],
      );
      return { data: comment };
    },
  ),
);

router.get(
  "/post/:postId",
  authentication(),
  validation(validators.postCommentsList),
  responseFormatter(async (req: Request) => {
    const data = await CommentService.getPostComments(
      req.validate.data.params.postId,
      req.validate.data.query,
      req.user,
    );
    return { data };
  }),
);


router.get(
  "/:commentId/replies",
  authentication(),
  validation(validators.repliesList),
  responseFormatter(async (req: Request) => {
    const data = await CommentService.getReplies(
      req.validate.data.params.commentId,
      req.validate.data.query,
      req.user,
    );
    return { data };
  }),
);


router.get(
  "/:commentId",
  authentication(),
  validation(validators.commentIdParam),
  responseFormatter(async (req: Request) => {
    const data = await CommentService.getComment(
      req.validate.data.params.commentId,
      req.user,
    );
    return { data };
  }),
);



router.patch(
  "/:commentId",
  authentication(),
  uploadMiddleware({
    multerMiddleware: localFileUpload({}).array("attachments", 3),
    validation: fileValidation.image,
    isRequird: false,
  }),
  validation(validators.updateComment),
  responseFormatter(async (req: Request) => {
    const data = await CommentService.updateComment(
      req.validate.data.params.commentId,
      req.validate.data.body,
      req.user,
      req.files as Express.Multer.File[],
    );
    return { data };
  }),
);

router.delete(
  "/:commentId",
  authentication(),
  validation(validators.commentIdParam),
  responseFormatter(async (req: Request) => {
    await CommentService.deleteComment(
      req.validate.data.params.commentId,
      req.user,
    );
    return {};
  }),
);


export default router;
