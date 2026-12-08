"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetForgotPassword = exports.resendConfirmEmail = exports.confirmEmail = exports.signup = exports.login = exports.loginSchema = void 0;
const zod_1 = require("zod");
const validation_js_1 = require("../../common/utils/validation.js");
const loginSchema = (lang) => {
    return zod_1.z.strictObject({
        email: validation_js_1.generalValidationFields.email(lang),
        password: validation_js_1.generalValidationFields.password(lang),
        FCM: zod_1.z.string().optional()
    });
};
exports.loginSchema = loginSchema;
const login = (lang) => {
    return zod_1.z.object({
        body: (0, exports.loginSchema)(lang),
        query: zod_1.z.strictObject({
            lang: zod_1.z.enum(["ar", "en"]).default("ar"),
        }),
    });
};
exports.login = login;
const signup = (lang) => {
    return zod_1.z.object({
        body: (0, exports.loginSchema)(lang)
            .safeExtend({
            username: validation_js_1.generalValidationFields.username(lang),
            phone: validation_js_1.generalValidationFields.phone(lang),
            confirmPassword: validation_js_1.generalValidationFields.confirmPassword(lang),
        })
            .superRefine((data, ctx) => {
            validation_js_1.generalValidationFields.matchFeild({
                original: "password",
                copy: "confirmPassword",
                data,
                ctx,
                lang,
            });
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
exports.signup = signup;
const confirmEmail = (lang) => {
    return zod_1.z.object({
        body: zod_1.z.strictObject({
            email: validation_js_1.generalValidationFields.email(lang),
            otp: validation_js_1.generalValidationFields.otp(lang),
        }),
    });
};
exports.confirmEmail = confirmEmail;
const resendConfirmEmail = (lang) => {
    return zod_1.z.object({
        body: zod_1.z.strictObject({
            email: validation_js_1.generalValidationFields.email(lang),
        }),
    });
};
exports.resendConfirmEmail = resendConfirmEmail;
const resetForgotPassword = (lang) => {
    return zod_1.z
        .object({
        body: zod_1.z.strictObject({
            email: validation_js_1.generalValidationFields.email(lang),
            otp: validation_js_1.generalValidationFields.otp(lang),
            password: validation_js_1.generalValidationFields.password(lang),
            confirmPassword: validation_js_1.generalValidationFields.confirmPassword(lang),
        }),
    })
        .superRefine((data, ctx) => {
        validation_js_1.generalValidationFields.matchFeild({
            original: "password",
            copy: "confirmPassword",
            data,
            ctx,
            lang,
        });
    });
};
exports.resetForgotPassword = resetForgotPassword;
