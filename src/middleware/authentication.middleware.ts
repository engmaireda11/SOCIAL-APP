import { NextFunction, Request, Response } from 'express';
import { RoleEnum, TokenTypeEnum } from '../common/enum';
import { tokenServices } from './../common/service/token.service';
import { ForbiddenException, UnothorizeException } from '../common/exceptions/domain.exception.js';

export const bearerAuth = async ({
  req,
  tokenType = TokenTypeEnum.ACCESS,
}: {
  req: Request;
  tokenType: TokenTypeEnum;
}) => {
  const [key, credentail] = (req.headers['authorization']?.split(' ') ||
    []) as [string, string];
  const { user, payload } = await tokenServices.decodeToken({
    authorization: credentail,
    tokenType,
  });
  req.user = user;
  req.payload = payload;
};

export const authentication = (tokenType = TokenTypeEnum.ACCESS) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const { authorization } = req.headers;
    if (!authorization) {
      throw new UnothorizeException('Unothorized Account');
    }

    const [key, credentail] = (authorization.split(' ') || []) as [string,string];
    console.log({ key, credentail });
    switch (key) {
      case 'Basic':
        const [email, password] = (Buffer.from(credentail as string, 'base64')
          .toString()
          .split(':'))as [string,string];
        req.user = await tokenServices.basicAuth({ email, password });
        break;
      case 'Bearer':
        await bearerAuth({ req, tokenType });
        break;
      default:
        throw new Error('Invalid Authentication Schema', {
          cause: { status: 400 },
        });

        break;
    }

    next();
  };
};

export const authrization = (accessRole:RoleEnum) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (req.user.role < accessRole) {
      throw new ForbiddenException('Forbidden Account');
    }

    next();
  };
};

// export const authrization = (accessRoles) => {
//   return async (req, res, next) => {
//   if(!accessRoles.includes(req.user.role)){
//     throw ForbiddenException("Forbidden Account")
//   }

//     next();
//   };
// }
