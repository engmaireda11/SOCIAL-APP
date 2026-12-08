import { email, z } from "zod";
import { GenderEnum, LangguageEnum } from "../../common/enum";
import { generalValidationFields } from "../../common/utils/validation.js";


export const loginSchema = (lang:LangguageEnum) => {
  return z.strictObject({
    email: generalValidationFields.email(lang),
    password: generalValidationFields.password(lang),
    FCM :z.string().optional()
  });
};

export const login = (lang:LangguageEnum) => {
  return z.object({
    body: loginSchema(lang),
    query: z.strictObject({
      lang: z.enum(["ar", "en"]).default("ar"),
      // darkMood:z.stringbool()
    }),
  });
};
export const signup = (lang:LangguageEnum) => {
  return z.object({
    body: loginSchema(lang)
      .safeExtend({
        username: generalValidationFields.username(lang),
        phone: generalValidationFields.phone(lang),
        confirmPassword: generalValidationFields.confirmPassword(lang),
        //gender:generalValidationFields.gender(lang),
        //confirmEmail:generalValidationFields.email(lang),
      })
      .superRefine((data, ctx) => {
        generalValidationFields.matchFeild({
          original: "password",
          copy: "confirmPassword",
          data,
          ctx,
          lang,
        });
        // generalValidationFields.matchFeild({original:"email",copy:"confirmEmail",data,ctx,lang})

        if (!data.username.includes(" ")) {
          ctx.addIssue({
            code: "custom",
            path: ["username"],
            message: "username must contain two parts",
          });
        }
      }),
  });
};

export const confirmEmail = (lang:LangguageEnum) => {
  return z.object({
    body: z.strictObject({
      email: generalValidationFields.email(lang),
      otp: generalValidationFields.otp(lang),
    }),
  });
};
export const resendConfirmEmail = (lang:LangguageEnum) => {
  return z.object({
    body: z.strictObject({
      email: generalValidationFields.email(lang),
    }),
  });
};
export const resetForgotPassword = (lang:LangguageEnum) => {
  return z
    .object({
      body: z.strictObject({
        email: generalValidationFields.email(lang),
        otp: generalValidationFields.otp(lang),
        password: generalValidationFields.password(lang),
        confirmPassword: generalValidationFields.confirmPassword(lang),
      }),
    })
    .superRefine((data, ctx) => {
      generalValidationFields.matchFeild({
        original: "password",
        copy: "confirmPassword",
        data,
        ctx,
        lang,
      });
    });
};
