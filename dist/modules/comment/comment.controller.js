"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const middleware_1 = require("../../middleware");
const comment_service_js_1 = __importDefault(require("./comment.service.js"));
const validators = __importStar(require("./comment.validation"));
const index_js_1 = require("../../common/utils/index.js");
const router = (0, express_1.Router)({ caseSensitive: true, strict: true });
router.post("/", (0, middleware_1.authentication)(), (0, middleware_1.uploadMiddleware)({
    multerMiddleware: (0, index_js_1.localFileUpload)({}).array("attachments", 3),
    validation: index_js_1.fileValidation.image,
    isRequird: false,
}), (0, middleware_1.validation)(validators.createComment), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const comment = await comment_service_js_1.default.creatComment(req.validate.data.body, req.user, req.files);
    return { data: comment };
}));
router.post("/reply", (0, middleware_1.authentication)(), (0, middleware_1.uploadMiddleware)({
    multerMiddleware: (0, index_js_1.localFileUpload)({}).array("attachments", 3),
    validation: index_js_1.fileValidation.image,
    isRequird: false,
}), (0, middleware_1.validation)(validators.createReply), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const comment = await comment_service_js_1.default.creatReply(req.validate.data.body, req.user, req.files);
    return { data: comment };
}));
router.get("/post/:postId", (0, middleware_1.authentication)(), (0, middleware_1.validation)(validators.postCommentsList), (0, middleware_1.responseFormatter)(async (req) => {
    const data = await comment_service_js_1.default.getPostComments(req.validate.data.params.postId, req.validate.data.query, req.user);
    return { data };
}));
router.get("/:commentId/replies", (0, middleware_1.authentication)(), (0, middleware_1.validation)(validators.repliesList), (0, middleware_1.responseFormatter)(async (req) => {
    const data = await comment_service_js_1.default.getReplies(req.validate.data.params.commentId, req.validate.data.query, req.user);
    return { data };
}));
router.get("/:commentId", (0, middleware_1.authentication)(), (0, middleware_1.validation)(validators.commentIdParam), (0, middleware_1.responseFormatter)(async (req) => {
    const data = await comment_service_js_1.default.getComment(req.validate.data.params.commentId, req.user);
    return { data };
}));
router.patch("/:commentId", (0, middleware_1.authentication)(), (0, middleware_1.uploadMiddleware)({
    multerMiddleware: (0, index_js_1.localFileUpload)({}).array("attachments", 3),
    validation: index_js_1.fileValidation.image,
    isRequird: false,
}), (0, middleware_1.validation)(validators.updateComment), (0, middleware_1.responseFormatter)(async (req) => {
    const data = await comment_service_js_1.default.updateComment(req.validate.data.params.commentId, req.validate.data.body, req.user, req.files);
    return { data };
}));
router.delete("/:commentId", (0, middleware_1.authentication)(), (0, middleware_1.validation)(validators.commentIdParam), (0, middleware_1.responseFormatter)(async (req) => {
    await comment_service_js_1.default.deleteComment(req.validate.data.params.commentId, req.user);
    return {};
}));
exports.default = router;
