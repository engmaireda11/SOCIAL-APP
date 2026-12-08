import { EmojiEnum, LangguageEnum, PostPrivacyEnum } from "../../common/enum";
import { z } from "zod";
import { generalValidationFields } from "../../common/utils/validation.js";
import { privacy, search } from "../user/user.validation.js";

export const createComment = (lang: LangguageEnum) => {
  return z
    .object({
      body: z.strictObject({
        content: z.string().min(5).max(50000).optional(),
        postId:generalValidationFields.id(lang),
        mentions: z
          .array(generalValidationFields.id(lang))
          .min(1)
          .max(5)
          .optional(),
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

     
    });
};


export const createReply = (lang: LangguageEnum) => {
  return z
    .object({
      body: z.strictObject({
        content: z.string().min(5).max(50000).optional(),
        postId:generalValidationFields.id(lang),
        commentId:generalValidationFields.id(lang),
        mentions: z
          .array(generalValidationFields.id(lang))
          .min(1)
          .max(5)
          .optional(),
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

     
    });
};

export const postCommentsList = (lang: LangguageEnum) => {
  return z.object({
    params: z.strictObject({
      postId: generalValidationFields.id(lang),
    }),
    query: z.strictObject({
      page: z.coerce.number().min(1).default(1),
      limit: z.coerce.number().min(1).default(10),
    }),
  });
};

export const commentIdParam = (lang: LangguageEnum) => {
  return z.object({
    params: z.strictObject({
      commentId: generalValidationFields.id(lang),
    }),
  });
};

export const updateComment = (lang: LangguageEnum) => {
  return z
    .object({
      params: z.strictObject({
        commentId: generalValidationFields.id(lang),
      }),
      body: z.strictObject({
        content: z.string().min(5).max(50000).optional(),
        mentions: z
          .array(generalValidationFields.id(lang))
          .min(1)
          .max(5)
          .optional(),
        removeMentions: z
          .array(generalValidationFields.id(lang))
          .min(1)
          .optional(),
        removeAttachments: z.array(z.string()).min(1).optional(),
      }),
      files: z.array(generalValidationFields.file(lang).optional()).optional(),
    })
    .superRefine((data, ctx) => {
      const b = data.body;
      if (
        !b?.content &&
        !b?.mentions?.length &&
        !b?.removeMentions?.length &&
        !b?.removeAttachments?.length &&
        !data.files?.length
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["body"],
          message: "Nothing to update",
        });
      }
      if (b?.mentions?.length) b.mentions = [...new Set(b.mentions)];
      if (b?.removeMentions?.length)
        b.removeMentions = [...new Set(b.removeMentions)];
      if (b?.removeAttachments?.length)
        b.removeAttachments = [...new Set(b.removeAttachments)];
    });
};

export const repliesList = (lang: LangguageEnum) => {
  return z.object({
    params: z.strictObject({
      commentId: generalValidationFields.id(lang),
    }),
    query: z.strictObject({
      page: z.coerce.number().min(1).default(1),
      limit: z.coerce.number().min(1).default(10),
    }),
  });
};

