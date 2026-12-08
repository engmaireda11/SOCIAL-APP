import { Router, Request, Response, NextFunction } from "express";
import {
  authentication,
  responseFormatter,
  uploadMiddleware,
  validation,
} from "../../middleware";
import postService from "./post.service.js";

import * as validators from "./post.validation";
import { fileValidation, localFileUpload } from "../../common/utils/index.js";
import { IPost } from "../../common/interface/post.interface.js";
import { IResponse } from "../../common/interface/response.interface.js";
import { listPostsDto, postReactionDto, updatePostDto } from "./dto/post.dto.js";
import { IPaginate } from "../../common/interface/paginate.interface.js";

const router = Router({ caseSensitive: true, strict: true });

router.post(
  "/",
  authentication(),
  uploadMiddleware({
    multerMiddleware: localFileUpload({}).array("attachments", 3),
    validation: fileValidation.image,
    isRequird: false,
  }),
  validation(validators.createPost),
  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<IPost>> => {
      const post = await postService.creatPost(
        req.validate.data.body,
        req.user,
        req.files as Express.Multer.File[],
      );
      return { data: post };
    },
  ),
);
router.get(
  "/",
  authentication(),

  validation(validators.listPosts),
  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<IPaginate<IPost>>> => {
      const post = await postService.listPosts(
        req.validate.data.query as listPostsDto["query"],
        req.user,
      );
      return { data: post };
    },
  ),
);
router.patch(
  "/:postId",
  authentication(),
  uploadMiddleware({
    multerMiddleware: localFileUpload({}).array("attachments", 3),
    validation: fileValidation.image,
    isRequird: false,
  }),
  validation(validators.updatePost),
  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<IPost>> => {
      const post = await postService.updatePost(
        req.validate.data.params as updatePostDto["params"],
        req.validate.data.body,
        req.user,
        req.files as Express.Multer.File[],
      );
      return { data: post };
    },
  ),
);
router.patch(
  "/:postId/reactions",
  authentication(),

  validation(validators.postReaction),
  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<IPost>> => {
      console.log({P:req.validate.data.params});
      
      const post = await postService.postReaction(
        req.user,
        req.validate.data.params as postReactionDto['params'],
        req.validate.data.body,
      
      );
      return { data: post };
    },
  ),
);


router.get(
  "/my-posts",
  authentication(),
  validation(validators.listPosts),
  responseFormatter(async (req: Request) => {
    const data = await postService.getMyPosts(
      req.validate.data.query as listPostsDto["query"],
      req.user,
    );
    return { data };
  }),
);


router.get(
  "/:postId",
  authentication(),
  validation(validators.postIdParam),
  responseFormatter(async (req: Request) => {
    const data = await postService.getPost(
      req.validate.data.params.postId,
      req.user,
    );
    return { data };
  }),
);


router.delete(
  "/:postId",
  authentication(),
  validation(validators.postIdParam),
  responseFormatter(async (req: Request) => {
    await postService.deletePost(req.validate.data.params.postId, req.user);
    return {};
  }),
);

export default router;
