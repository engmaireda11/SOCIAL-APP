import { NextFunction, Request, Response, Router } from 'express';
import authServices from './authentication.service.js';

import { responseFormatter, validation } from '../../middleware';
import { IResponse, IUser } from '../../common/interface';
import * as validators from './authentication.validation.js'
import { getIssuer } from '../../common/utils/isseuer.js';
import { ILoginResponse } from './entities/authentication.entity.js';

const router = Router({ strict: true, caseSensitive: true });

router.post(
  '/signup-with-gmail',

  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<ILoginResponse>> => {
           
      console.log({data:req.validate.data.body})
      const {data,status} = await authServices.signupWithGmail(req.body,getIssuer(req));
      return { status, data };
    },
  ),
);
router.post(
  '/signup',
  validation(validators.signup),
  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<IUser>> => {
           
      console.log({data:req.validate.data.body})
      const data = await authServices.signup(req.validate.data.body);
      return { status: 201, data };
    },
  ),
);
router.post(
  '/login',
  validation(validators.login),
  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<ILoginResponse>> => {
           
   
      const data = await authServices.login(req.validate.data.body,getIssuer(req));
      return { status: 201, data };
    },
  ),
);

router.patch("/confirm-email",validation(validators.confirmEmail), responseFormatter(async(   req: Request,
      res: Response,
      next: NextFunction,)=>{

const data =await authServices.confirmEmail(req.body)
  
}))
router.patch("/resend-confirm-email",validation(validators.resendConfirmEmail), responseFormatter(async(   req: Request,
      res: Response,
      next: NextFunction,)=>{

const data =await authServices.resendConfirmEmail(req.body)
  
}))

router.post("/request-forget-password-code",validation(validators.resendConfirmEmail), responseFormatter(async(req:Request,res:Response,next:NextFunction)=>{

const data =await authServices.requestForgotPasswordCode(req.body)
    return ({status:201,data})
}))

router.post("/verify-forgot-password",validation(validators.confirmEmail), responseFormatter(async(req:Request,res:Response,next:NextFunction)=>{

const data =await authServices.verifyForgotPasswordCode(req.body)
    return ({status:200,data})
}))
router.patch("/reset-forgot-password",validation(validators.resetForgotPassword), responseFormatter(async(req:Request,res:Response,next:NextFunction)=>{

const data =await authServices.resetForgotPassword(req.body)
    return ({status:200,data})
}))

export default router;
