import { z } from 'zod';
import { LangguageEnum } from '../../common/enum';
import { generalValidationFields } from '../../common/utils/validation.js';

const pagination = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
};

export const userIdParam = (lang: LangguageEnum) =>
  z.object({
    params: z.strictObject({ userId: generalValidationFields.id(lang) }),
  });

export const userList = (lang: LangguageEnum) =>
  z.object({
    params: z.strictObject({ userId: generalValidationFields.id(lang) }),
    query: z.strictObject(pagination),
  });

export const paginationQuery = (lang: LangguageEnum) =>
  z.object({ query: z.strictObject(pagination) });

export const respondRequest = (lang: LangguageEnum) =>
  z.object({
    params: z.strictObject({ followId: generalValidationFields.id(lang) }),
    body: z.strictObject({ action: z.enum(['accept', 'reject']) }),
  });