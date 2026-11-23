import { NextFunction, Request, Response } from 'express';
import { IError } from '../common/interface';



export const globleErrorHandeling =  (
  error: IError,
  req: Request,
  res: Response,
  next: NextFunction,
): Response => {
  return res.status(error?.status || 500).json({
    error_message: error.message || 'Server Error',
    
    error,
    stack: error.stack,
  });
};
