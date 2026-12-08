"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postIdParam = exports.postReaction = exports.listPosts = exports.updatePost = exports.createPost = void 0;
const enum_1 = require("../../common/enum");
const zod_1 = require("zod");
const validation_js_1 = require("../../common/utils/validation.js");
const createPost = (lang) => {
    return zod_1.z
        .object({
        body: zod_1.z.strictObject({
            content: zod_1.z.string().min(5).max(50000).optional(),
            allowShare: zod_1.z
                .stringbool({ truthy: ["true"], falsy: ["false"] })
                .default(true),
            mentions: zod_1.z
                .array(validation_js_1.generalValidationFields.id(lang))
                .min(1)
                .max(5)
                .optional(),
            privacy: zod_1.z.coerce
                .number()
                .pipe(zod_1.z.union([
                zod_1.z.literal(enum_1.PostPrivacyEnum.PUBLIC),
                zod_1.z.literal(enum_1.PostPrivacyEnum.FRIENDS),
                zod_1.z.literal(enum_1.PostPrivacyEnum.ONLY_ME),
            ]))
                .default(enum_1.PostPrivacyEnum.PUBLIC),
        }),
        files: zod_1.z.array(validation_js_1.generalValidationFields.file(lang).optional()).optional(),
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
        if (!Object.values(enum_1.PostPrivacyEnum).includes(data.body?.privacy)) {
            ctx.addIssue({
                code: "custom",
                path: ["Privacy"],
                message: "Invalid Privacy",
            });
        }
    });
};
exports.createPost = createPost;
const updatePost = (lang) => {
    return zod_1.z
        .object({
        params: zod_1.z.strictObject({
            postId: validation_js_1.generalValidationFields.id(lang)
        }),
        body: zod_1.z.strictObject({
            content: zod_1.z.string().min(5).max(50000).optional(),
            allowShare: zod_1.z
                .stringbool({ truthy: ["true"], falsy: ["false"] })
                .optional(),
            mentions: zod_1.z
                .array(validation_js_1.generalValidationFields.id(lang))
                .min(1)
                .max(5)
                .optional(),
            removeMentions: zod_1.z
                .array(validation_js_1.generalValidationFields.id(lang))
                .min(1)
                .optional(),
            removeAttacments: zod_1.z
                .array(zod_1.z.string())
                .min(1)
                .optional(),
            privacy: zod_1.z.coerce
                .number()
                .pipe(zod_1.z.union([
                zod_1.z.literal(enum_1.PostPrivacyEnum.PUBLIC),
                zod_1.z.literal(enum_1.PostPrivacyEnum.FRIENDS),
                zod_1.z.literal(enum_1.PostPrivacyEnum.ONLY_ME),
            ]))
                .optional(),
        }),
        files: zod_1.z.array(validation_js_1.generalValidationFields.file(lang).optional()).optional(),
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
    });
};
exports.updatePost = updatePost;
const listPosts = (lang) => {
    return zod_1.z.object({
        query: zod_1.z.strictObject({
            page: zod_1.z.coerce.number().min(1),
            limit: zod_1.z.coerce.number().min(1),
            search: zod_1.z.string().optional(),
        })
    });
};
exports.listPosts = listPosts;
const postReaction = (lang) => {
    return zod_1.z.object({
        params: zod_1.z.strictObject({
            postId: validation_js_1.generalValidationFields.id(lang),
        }),
        body: zod_1.z.strictObject({
            emoji: zod_1.z.enum(enum_1.EmojiEnum).default(enum_1.EmojiEnum.LIKE)
        })
    });
};
exports.postReaction = postReaction;
const postIdParam = (lang) => {
    return zod_1.z.object({
        params: zod_1.z.strictObject({
            postId: validation_js_1.generalValidationFields.id(lang),
        }),
    });
};
exports.postIdParam = postIdParam;
