"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.acceptFriendRequest = exports.profileParam = exports.sendFriendRequest = exports.deleteAccount = exports.changePassword = exports.updateProfile = exports.privacy = exports.search = void 0;
const zod_1 = require("zod");
const enum_1 = require("../../common/enum");
const validation_js_1 = require("../../common/utils/validation.js");
const search = (lang) => zod_1.z.object({
    query: zod_1.z.strictObject({
        q: zod_1.z.string().trim().min(2).max(50),
        page: zod_1.z.coerce.number().int().min(1).default(1),
        limit: zod_1.z.coerce.number().int().min(1).max(30).default(10),
    }),
});
exports.search = search;
const privacy = (lang) => zod_1.z.object({ body: zod_1.z.strictObject({ isPrivate: zod_1.z.boolean() }) });
exports.privacy = privacy;
const updateProfile = (lang) => zod_1.z.object({
    body: zod_1.z
        .strictObject({
        firstname: zod_1.z.string().min(2).max(25).optional(),
        lastname: zod_1.z.string().min(2).max(25).optional(),
        phone: validation_js_1.generalValidationFields.phone(lang).optional(),
        DOB: zod_1.z.coerce.date().optional(),
        gender: zod_1.z.enum(enum_1.GenderEnum).optional(),
    })
        .refine((body) => Object.keys(body).length > 0, {
        message: 'Nothing to update',
    }),
});
exports.updateProfile = updateProfile;
const changePassword = (lang) => zod_1.z.object({
    body: zod_1.z
        .strictObject({
        oldPassword: zod_1.z.string(),
        password: validation_js_1.generalValidationFields.password(lang),
        confirmPassword: validation_js_1.generalValidationFields.confirmPassword(lang),
    })
        .superRefine((data, ctx) => {
        validation_js_1.generalValidationFields.matchFeild({
            original: 'password',
            copy: 'confirmPassword',
            data,
            ctx,
            lang,
        });
    }),
});
exports.changePassword = changePassword;
const deleteAccount = (lang) => zod_1.z.object({ body: zod_1.z.strictObject({ password: zod_1.z.string().optional() }) });
exports.deleteAccount = deleteAccount;
const sendFriendRequest = (lang) => zod_1.z.object({ body: zod_1.z.strictObject({ receiverId: validation_js_1.generalValidationFields.id(lang), note: zod_1.z.string().optional() }) });
exports.sendFriendRequest = sendFriendRequest;
const profileParam = (lang) => zod_1.z.object({ params: zod_1.z.strictObject({ id: validation_js_1.generalValidationFields.id(lang) }) });
exports.profileParam = profileParam;
const acceptFriendRequest = (lang) => zod_1.z.object({ params: zod_1.z.strictObject({ friendRequesId: validation_js_1.generalValidationFields.id(lang) }) });
exports.acceptFriendRequest = acceptFriendRequest;
