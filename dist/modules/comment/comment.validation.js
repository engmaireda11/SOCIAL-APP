"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.repliesList = exports.updateComment = exports.commentIdParam = exports.postCommentsList = exports.createReply = exports.createComment = void 0;
const zod_1 = require("zod");
const validation_js_1 = require("../../common/utils/validation.js");
const createComment = (lang) => {
    return zod_1.z
        .object({
        body: zod_1.z.strictObject({
            content: zod_1.z.string().min(5).max(50000).optional(),
            postId: validation_js_1.generalValidationFields.id(lang),
            mentions: zod_1.z
                .array(validation_js_1.generalValidationFields.id(lang))
                .min(1)
                .max(5)
                .optional(),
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
    });
};
exports.createComment = createComment;
const createReply = (lang) => {
    return zod_1.z
        .object({
        body: zod_1.z.strictObject({
            content: zod_1.z.string().min(5).max(50000).optional(),
            postId: validation_js_1.generalValidationFields.id(lang),
            commentId: validation_js_1.generalValidationFields.id(lang),
            mentions: zod_1.z
                .array(validation_js_1.generalValidationFields.id(lang))
                .min(1)
                .max(5)
                .optional(),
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
    });
};
exports.createReply = createReply;
const postCommentsList = (lang) => {
    return zod_1.z.object({
        params: zod_1.z.strictObject({
            postId: validation_js_1.generalValidationFields.id(lang),
        }),
        query: zod_1.z.strictObject({
            page: zod_1.z.coerce.number().min(1).default(1),
            limit: zod_1.z.coerce.number().min(1).default(10),
        }),
    });
};
exports.postCommentsList = postCommentsList;
const commentIdParam = (lang) => {
    return zod_1.z.object({
        params: zod_1.z.strictObject({
            commentId: validation_js_1.generalValidationFields.id(lang),
        }),
    });
};
exports.commentIdParam = commentIdParam;
const updateComment = (lang) => {
    return zod_1.z
        .object({
        params: zod_1.z.strictObject({
            commentId: validation_js_1.generalValidationFields.id(lang),
        }),
        body: zod_1.z.strictObject({
            content: zod_1.z.string().min(5).max(50000).optional(),
            mentions: zod_1.z
                .array(validation_js_1.generalValidationFields.id(lang))
                .min(1)
                .max(5)
                .optional(),
            removeMentions: zod_1.z
                .array(validation_js_1.generalValidationFields.id(lang))
                .min(1)
                .optional(),
            removeAttachments: zod_1.z.array(zod_1.z.string()).min(1).optional(),
        }),
        files: zod_1.z.array(validation_js_1.generalValidationFields.file(lang).optional()).optional(),
    })
        .superRefine((data, ctx) => {
        const b = data.body;
        if (!b?.content &&
            !b?.mentions?.length &&
            !b?.removeMentions?.length &&
            !b?.removeAttachments?.length &&
            !data.files?.length) {
            ctx.addIssue({
                code: "custom",
                path: ["body"],
                message: "Nothing to update",
            });
        }
        if (b?.mentions?.length)
            b.mentions = [...new Set(b.mentions)];
        if (b?.removeMentions?.length)
            b.removeMentions = [...new Set(b.removeMentions)];
        if (b?.removeAttachments?.length)
            b.removeAttachments = [...new Set(b.removeAttachments)];
    });
};
exports.updateComment = updateComment;
const repliesList = (lang) => {
    return zod_1.z.object({
        params: zod_1.z.strictObject({
            commentId: validation_js_1.generalValidationFields.id(lang),
        }),
        query: zod_1.z.strictObject({
            page: zod_1.z.coerce.number().min(1).default(1),
            limit: zod_1.z.coerce.number().min(1).default(10),
        }),
    });
};
exports.repliesList = repliesList;
