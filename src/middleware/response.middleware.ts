import { NextFunction, Request, Response } from 'express';
import { IResponse } from '../common/interface';

export const responseFormatter = (handler: Function) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    const {
      data = undefined,
      extra = undefined,
      message = true,
      status = 200,
    }: IResponse = (await handler(req, res, next)) || {};
    if (res.headersSent) return;

    return res.status(status).json({ message, status, data, extra });
  };
};
