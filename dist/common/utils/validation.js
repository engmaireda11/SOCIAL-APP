"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generalValidationFields = void 0;
const zod_1 = require("zod");
const mongoose_1 = __importDefault(require("mongoose"));
const enum_1 = require("../enum");
const matchFeild = ({ original, copy, data, ctx, lang, }) => {
    if (data[original] != data[copy]) {
        ctx.addIssue({
            code: 'custom',
            path: ['copy'],
            message: lang == enum_1.LangguageEnum.EN
                ? `Fail to match between ${original} and ${copy}`
                : `فشل التطابق بين كلا من ${original} و ${copy}`,
        });
    }
};
exports.generalValidationFields = {
    username: (lang) => zod_1.z.string().min(2, {
        message: lang == enum_1.LangguageEnum.AR
            ? 'عفوا لا يمكن ادخال اسم المستخدم اقل من حرفين'
            : 'minimum length 2 chars',
    }),
    phone: (lang) => zod_1.z.e164(),
    file: (lang) => zod_1.z.object({
        fieldname: zod_1.z.string(),
        originalname: zod_1.z.string(),
        encoding: zod_1.z.string(),
        mimetype: zod_1.z.string(),
        buffer: zod_1.z.instanceof(Buffer),
        size: zod_1.z.number(),
        path: zod_1.z.string().optional(),
    }),
    id: (lang) => zod_1.z.string().refine((data) => {
        return mongoose_1.default.Types.ObjectId.isValid(data);
    }, { message: 'Invaild Receiver Id Formate' }),
    confirmPassword: (lang) => zod_1.z.string().min(8).max(16),
    email: (lang) => zod_1.z.email({
        message: lang == enum_1.LangguageEnum.AR
            ? 'هذا الايميل غي صحيح الرجاء ادخال ايميل يطابق هذا الشكل example@any.com'
            : 'Invaild Email Format Please Add Vaild Email Like example@any.com',
    }),
    otp: (lang) => zod_1.z
        .string()
        .length(6, 'OTP must be exactly 6 digits')
        .regex(/^\d{6}$/, 'OTP must contain only numbers'),
    password: (lang) => zod_1.z
        .string()
        .min(8)
        .max(16)
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,16}$/),
    matchFeild,
};
