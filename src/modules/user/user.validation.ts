import { z } from 'zod';
import { GenderEnum, LangguageEnum } from '../../common/enum';
import { generalValidationFields } from '../../common/utils/validation.js';

export const search = (lang: LangguageEnum) =>
  z.object({
    query: z.strictObject({
      q: z.string().trim().min(2).max(50),
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(30).default(10),
    }),
  });

  export const privacy = (lang: LangguageEnum) =>
  z.object({ body: z.strictObject({ isPrivate: z.boolean() }) });

export const updateProfile = (lang: LangguageEnum) =>
  z.object({
    body: z
      .strictObject({
        firstname: z.string().min(2).max(25).optional(),
        lastname: z.string().min(2).max(25).optional(),
        phone: generalValidationFields.phone(lang).optional(),
        DOB: z.coerce.date().optional(),
        gender: z.enum(GenderEnum).optional(),
      })
      .refine((body) => Object.keys(body).length > 0, {
        message: 'Nothing to update',
      }),
  });

export const changePassword = (lang: LangguageEnum) =>
  z.object({
    body: z
      .strictObject({
        oldPassword: z.string(),
        password: generalValidationFields.password(lang),
        confirmPassword: generalValidationFields.confirmPassword(lang),
      })
      .superRefine((data, ctx) => {
        generalValidationFields.matchFeild({
          original: 'password',
          copy: 'confirmPassword',
          data,
          ctx,
          lang,
        });
      }),
  });

export const deleteAccount = (lang: LangguageEnum) =>
  z.object({ body: z.strictObject({ password: z.string().optional() }) });



export const sendFriendRequest = (lang: LangguageEnum) =>
  z.object({ body: z.strictObject({ receiverId: generalValidationFields.id(lang), note: z.string().optional() }) });


export const profileParam = (lang: LangguageEnum) =>
  z.object({ params: z.strictObject({ id: generalValidationFields.id(lang) }) });


export const acceptFriendRequest = (lang: LangguageEnum) =>
  z.object({ params: z.strictObject({ friendRequesId: generalValidationFields.id(lang) }) });
