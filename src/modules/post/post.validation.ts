import { EmojiEnum, LangguageEnum, PostPrivacyEnum } from "../../common/enum";
import { z } from "zod";
import { generalValidationFields } from "../../common/utils/validation.js";
import { privacy, search } from "../user/user.validation.js";


export const createPost = (lang: LangguageEnum) => {
  return z
    .object({
      
      body: z.strictObject({
        content: z.string().min(5).max(50000).optional(),
        allowShare: z
          .stringbool({ truthy: ["true"], falsy: ["false"] })
          .default(true),
        mentions: z
          .array(generalValidationFields.id(lang))
          .min(1)
          .max(5)
          .optional(),
        privacy: z.coerce
          .number()
          .pipe(
            z.union([
              z.literal(PostPrivacyEnum.PUBLIC),
              z.literal(PostPrivacyEnum.FRIENDS),
              z.literal(PostPrivacyEnum.ONLY_ME),
            ]),
          )
          .default(PostPrivacyEnum.PUBLIC),
      }),
      files: z.array(generalValidationFields.file(lang).optional()).optional(),
    })
    .superRefine((data, ctx) => {
      console.log({ data });
      if (!data.body?.content?.length && !data.files?.length) {
        ctx.addIssue({
          code: "custom",
          path: ["content"],
          message: "Content Is Required",
        });
      }

      if (data.body?.mentions?.length) {
        data.body.mentions = [...new Set(data.body.mentions)];
      }

      if (!Object.values(PostPrivacyEnum).includes(data.body?.privacy)) {
        ctx.addIssue({
          code: "custom",
          path: ["Privacy"],
          message: "Invalid Privacy",
        });
      }
    });
};
export const updatePost = (lang: LangguageEnum) => {
  return z
    .object({
      params:z.strictObject({
        postId:generalValidationFields.id(lang)
      }),
      body: z.strictObject({
        content: z.string().min(5).max(50000).optional(),
        allowShare: z
          .stringbool({ truthy: ["true"], falsy: ["false"] })
          .optional(),
        mentions: z
          .array(generalValidationFields.id(lang))
          .min(1)
          .max(5)
          .optional(),
        removeMentions: z
          .array(generalValidationFields.id(lang))
          .min(1)
        
          .optional(),
        removeAttacments: z
          .array(z.string())
          .min(1)
        
          .optional(),
        privacy: z.coerce
          .number()
          .pipe(
            z.union([
              z.literal(PostPrivacyEnum.PUBLIC),
              z.literal(PostPrivacyEnum.FRIENDS),
              z.literal(PostPrivacyEnum.ONLY_ME),
            ]),
          )
          .optional(),
      }),
      files: z.array(generalValidationFields.file(lang).optional()).optional(),
    })
    .superRefine((data, ctx) => {
   

      
      
      
      if (data.body?.mentions?.length) {
        data.body.mentions = [...new Set(data.body.mentions)];
      }
      if (data.body?.removeMentions?.length) {
        data.body.removeMentions = [...new Set(data.body.removeMentions)];
      }
      if (data.body?.removeAttacments?.length) {
        data.body.removeAttacments = [...new Set(data.body.removeAttacments)];
      }

})}


export const listPosts =(lang:LangguageEnum)=>{
 return z.object({
    query:z.strictObject({
      page:z.coerce.number().min(1),
      limit:z.coerce.number().min(1),
      search:z.string().optional(),
    })
  })
}


export const postReaction =(lang:LangguageEnum)=>{
  return z.object({
    params:z.strictObject({
      postId:generalValidationFields.id(lang),

    }),
    body:z.strictObject({
      emoji:z.enum(EmojiEnum).default(EmojiEnum.LIKE)
    })
  })

}

export const postIdParam = (lang: LangguageEnum) => {
  return z.object({
    params: z.strictObject({
      postId: generalValidationFields.id(lang),
    }),
  });
};
