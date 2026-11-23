import {Router, Request, Response, NextFunction} from 'express';
import { RoleEnum, TokenTypeEnum } from '../../common/enum';
import userService from './user.service'
import { getIssuer } from '../../common/utils/isseuer.js';
import { fileValidation, localFileUpload } from '../../common/utils/index.js';
import { authentication, authrization, responseFormatter, uploadMiddleware, validation } from '../../middleware';
import * as validators from './user.validation';


const router =Router({caseSensitive:true,strict:true})

router.get("/",authentication(),responseFormatter(async (req:Request,res:Response,next:NextFunction)=>{
    return {data:req.user}
}))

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
 responseFormatter( async (req:Request,res:Response,next:NextFunction) => {
    const data = await userService.rotateToken(
      req.payload,
      req.user,
     getIssuer(req),
    );
    return ({ message: "user", status: 200, data });
  },)
);

router.post("/logout", authentication(), responseFormatter(async(req:Request,res:Response,next:NextFunction)=> {
  const data = await userService.logout(req.payload, req.user, req.body);
  return ({  message: "user", status: 200, data });
}))

router.patch(
  "/profile-image",
  authentication(),
  uploadMiddleware({
   multerMiddleware:localFileUpload({maxFileSize:5}).single("attachment"),
   customPath:"users",
   validation:fileValidation.image
  }),

  responseFormatter(async (req:Request, res:Response, next:NextFunction) => {

    return { res, data: {user:req.file} };
  }),
);
router.patch(
  "/privacy",
  authentication(),
  validation(validators.privacy),
  responseFormatter(async (req: Request) => {
    const data = await userService.setPrivacy(req.user, req.validate.data.body.isPrivate);
    return { data };
  }),
);

router.patch(
  "/profile",
  authentication(),
  validation(validators.updateProfile),
  responseFormatter(async (req: Request) => {
    const data = await userService.updateProfile(req.user, req.validate.data.body);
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
    const data = await userService.getProfile(req.user, req.validate.data.params.id);
    return { data };
  }),
);
export default router