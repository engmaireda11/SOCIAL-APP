"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.respondRequest = exports.paginationQuery = exports.userList = exports.userIdParam = void 0;
const zod_1 = require("zod");
const validation_js_1 = require("../../common/utils/validation.js");
const pagination = {
    page: zod_1.z.coerce.number().int().min(1).default(1),
    limit: zod_1.z.coerce.number().int().min(1).max(50).default(10),
};
const userIdParam = (lang) => zod_1.z.object({
    params: zod_1.z.strictObject({ userId: validation_js_1.generalValidationFields.id(lang) }),
});
exports.userIdParam = userIdParam;
const userList = (lang) => zod_1.z.object({
    params: zod_1.z.strictObject({ userId: validation_js_1.generalValidationFields.id(lang) }),
    query: zod_1.z.strictObject(pagination),
});
exports.userList = userList;
const paginationQuery = (lang) => zod_1.z.object({ query: zod_1.z.strictObject(pagination) });
exports.paginationQuery = paginationQuery;
const respondRequest = (lang) => zod_1.z.object({
    params: zod_1.z.strictObject({ followId: validation_js_1.generalValidationFields.id(lang) }),
    body: zod_1.z.strictObject({ action: zod_1.z.enum(['accept', 'reject']) }),
});
exports.respondRequest = respondRequest;
