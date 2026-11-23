import { NextFunction, Request, RequestHandler, Response } from 'express';
import { BadRequestException } from '../common/exceptions/domain.exception.js';
import { processMulterUpload } from '../common/utils/index.js';
import { boolean } from 'zod';

export const uploadMiddleware = ({
  isRequird = true,
  multerMiddleware,
  customPath = 'general',
  validation = [],
}: {
  isRequird?: boolean;
  multerMiddleware: RequestHandler;
  customPath?: string;
  validation: string[];
}) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    multerMiddleware(req, res, async (error?: any) => {
      if (error) {
        return next(
          new Error(error.message, {
            cause: { status: 400 },
          }),
        );
      }

      try {
        if (
          isRequird &&
          !req.file &&
          !(Array.isArray(req.files) && req.files.length) &&
          !(typeof req.files == 'object' && Object.keys(req.files)?.length)
        ) {
          next(new BadRequestException('File Is Required'));
          return;
        }
        await processMulterUpload({ customPath, validation, req, isRequired: isRequird });
        next();
      } catch (error: any) {
        next(new Error(error.message, { cause: { status: 400 } }));
      }
    });
  };
};
