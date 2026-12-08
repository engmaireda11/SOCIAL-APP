import { NextFunction, Request, Response } from 'express';
import { LangguageEnum } from '../common/enum';
import { BadRequestException } from '../common/exceptions';
import { file, ZodType } from 'zod';



type ValidationSchemaType = (lang:LangguageEnum)=>ZodType
export const validation = (schema:ValidationSchemaType) => {
  return (req: Request, res: Response, next: NextFunction): void => {

    const lang = Number(req.headers['accept-language'] ?? LangguageEnum.EN);
    console.log({ lang });

    const validationResult = schema(lang).safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
      files:req.files,
      file:req.file
  
    });
    
    if (!validationResult.success) {
      console.log({ issues: validationResult.error.issues });
      throw new BadRequestException(
        'Validation Error',
        validationResult.error.issues,
      );
    }
    req.validate = validationResult;
    next();
  };
};
