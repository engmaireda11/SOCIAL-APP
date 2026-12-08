import { Router, Request, Response, NextFunction } from "express";
import { RoleEnum, TokenTypeEnum } from "../../common/enum";
import userService from "./user.service";
import { getIssuer } from "../../common/utils/isseuer.js";
import { fileValidation, localFileUpload } from "../../common/utils";
import {
  authentication,
  authrization,
  responseFormatter,
  uploadMiddleware,
  validation,
} from "../../middleware";
import * as validators from "./user.validation";
import { IResponse ,IUser,IFriendRequest} from "../../common/interface";


const router = Router({ caseSensitive: true, strict: true });

router.get(
  "/",
  authentication(),
  responseFormatter(async (req: Request, res: Response, next: NextFunction) => {
    return { data: req.user };
  }),
);

router.get(
  "/search",
  authentication(),
  validation(validators.search),
  responseFormatter(async (req: Request) => {
    const data = await userService.search(req.user, req.validate.data.query);
    return { data };
  }),
);

router.get(
  "/suggestions",
  authentication(),
  responseFormatter(async (req: Request) => {
    return { data: await userService.suggestions(req.user) };
  }),
);

router.post(
  "/rotate-token",
  authentication(TokenTypeEnum.REFRESS),
  responseFormatter(async (req: Request, res: Response, next: NextFunction) => {
    const data = await userService.rotateToken(
      req.payload,
      req.user,
      getIssuer(req),
    );
    return { message: "user", status: 200, data };
  }),
);

router.post(
  "/logout",
  authentication(),
  responseFormatter(async (req: Request, res: Response, next: NextFunction) => {
    const data = await userService.logout(req.payload, req.user, req.body);
    return { message: "user", status: 200, data };
  }),
);

router.patch(
  "/profile-cover-image",
  authentication(),
  uploadMiddleware({
    multerMiddleware: localFileUpload({}).array("attachments", 3),
    customPath: "users",
    validation: fileValidation.image,
  }),

  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<IUser>> => {
      // console.log('Uploaded File:', req.file);
      const account = await userService.coverImages(
        req.files as Express.Multer.File[],
        req.user,
      );

      return { data: account };
    },
  ),
);
// router.patch(
//   "/profile-image",
//   authentication(),
//   uploadMiddleware({
//    multerMiddleware:localFileUpload({}).single("attachment"),
//    customPath:"users",
//    validation:fileValidation.image
//   }),

//   responseFormatter(async (req:Request, res:Response, next:NextFunction):Promise<IResponse<IUser>> => {
//     console.log('Uploaded File:', req.file);
//     const account = await userService.profileImage(req.file as Express.Multer.File,req.user)

//     return { data:account };
//   }),
// );
router.patch(
  "/profile-image",
  authentication(),

  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<string>> => {
     // console.log("Uploaded File:", req.file);
      const url = await userService.profileImage(
        req.body,
        req.user,
      );

      return { data: url };
    },
  ),
);
router.patch(
  "/privacy",
  authentication(),
  validation(validators.privacy),
  responseFormatter(async (req: Request) => {
    const data = await userService.setPrivacy(
      req.user,
      req.validate.data.body.isPrivate,
    );
    return { data };
  }),
);

router.patch(
  "/profile",
  authentication(),
  validation(validators.updateProfile),
  responseFormatter(async (req: Request) => {
    const data = await userService.updateProfile(
      req.user,
      req.validate.data.body,
    );
    return { data };
  }),
);

router.patch(
  "/password",
  authentication(),
  validation(validators.changePassword),
  responseFormatter(async (req: Request) => {
    await userService.changePassword(req.user, req.validate.data.body);
    return { message: true };
  }),
);

router.delete(
  "/",
  authentication(),
  validation(validators.deleteAccount),
  responseFormatter(async (req: Request) => {
    await userService.deleteAccount(req.user, req.validate.data.body.password);
    return {};
  }),
);

router.get(
  "/:id",
  authentication(),
  validation(validators.profileParam),
  responseFormatter(async (req: Request) => {
    const data = await userService.getProfile(
      req.user,
      req.validate.data.params.id,
    );
    return { data };
  }),
);
router.post(
  "/send-friend-request",
  authentication(),
  validation(validators.sendFriendRequest),
  responseFormatter(async (req: Request,res: Response,next: NextFunction): Promise<IResponse<IFriendRequest>> => {
    const request = await userService.sendFriendRequest(
      req.user,
      req.validate.data.body,
    
    );
    return { data: request };
  }),
);
router.patch(
  "/cancel-friend-request/:friendRequesId",
  authentication(),
  validation(validators.acceptFriendRequest),
  responseFormatter(async (req: Request,res: Response,next: NextFunction): Promise<IResponse<IFriendRequest>> => {
    const request = await userService.cancelFriendRequest(
      req.user,
      req.validate.data.params,
    
    );
    return { data: request };
  }),
);
router.patch(
  "/accept-friend-request/:friendRequesId",
  authentication(),
  validation(validators.acceptFriendRequest),
  responseFormatter(async (req: Request,res: Response,next: NextFunction): Promise<IResponse<IFriendRequest>> => {
    const request = await userService.acceptFriendRequest(
      req.user,
      req.validate.data.params,
    
    );
    return { data: request };
  }),
);
export default router;
