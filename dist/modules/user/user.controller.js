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
const enum_1 = require("../../common/enum");
const user_service_1 = __importDefault(require("./user.service"));
const isseuer_js_1 = require("../../common/utils/isseuer.js");
const index_js_1 = require("../../common/utils/index.js");
const middleware_1 = require("../../middleware");
const validators = __importStar(require("./user.validation"));
const router = (0, express_1.Router)({ caseSensitive: true, strict: true });
router.get("/", (0, middleware_1.authentication)(), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    return { data: req.user };
}));
router.get("/search", (0, middleware_1.authentication)(), (0, middleware_1.validation)(validators.search), (0, middleware_1.responseFormatter)(async (req) => {
    const data = await user_service_1.default.search(req.user, req.validate.data.query);
    return { data };
}));
router.get("/suggestions", (0, middleware_1.authentication)(), (0, middleware_1.responseFormatter)(async (req) => {
    return { data: await user_service_1.default.suggestions(req.user) };
}));
router.post("/rotate-token", (0, middleware_1.authentication)(enum_1.TokenTypeEnum.REFRESS), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await user_service_1.default.rotateToken(req.payload, req.user, (0, isseuer_js_1.getIssuer)(req));
    return ({ message: "user", status: 200, data });
}));
router.post("/logout", (0, middleware_1.authentication)(), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await user_service_1.default.logout(req.payload, req.user, req.body);
    return ({ message: "user", status: 200, data });
}));
router.patch("/profile-image", (0, middleware_1.authentication)(), (0, middleware_1.uploadMiddleware)({
    multerMiddleware: (0, index_js_1.localFileUpload)({ maxFileSize: 5 }).single("attachment"),
    customPath: "users",
    validation: index_js_1.fileValidation.image
}), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    return { res, data: { user: req.file } };
}));
router.patch("/privacy", (0, middleware_1.authentication)(), (0, middleware_1.validation)(validators.privacy), (0, middleware_1.responseFormatter)(async (req) => {
    const data = await user_service_1.default.setPrivacy(req.user, req.validate.data.body.isPrivate);
    return { data };
}));
router.patch("/profile", (0, middleware_1.authentication)(), (0, middleware_1.validation)(validators.updateProfile), (0, middleware_1.responseFormatter)(async (req) => {
    const data = await user_service_1.default.updateProfile(req.user, req.validate.data.body);
    return { data };
}));
router.patch("/password", (0, middleware_1.authentication)(), (0, middleware_1.validation)(validators.changePassword), (0, middleware_1.responseFormatter)(async (req) => {
    await user_service_1.default.changePassword(req.user, req.validate.data.body);
    return { message: true };
}));
router.delete("/", (0, middleware_1.authentication)(), (0, middleware_1.validation)(validators.deleteAccount), (0, middleware_1.responseFormatter)(async (req) => {
    await user_service_1.default.deleteAccount(req.user, req.validate.data.body.password);
    return {};
}));
router.get("/:id", (0, middleware_1.authentication)(), (0, middleware_1.validation)(validators.profileParam), (0, middleware_1.responseFormatter)(async (req) => {
    const data = await user_service_1.default.getProfile(req.user, req.validate.data.params.id);
    return { data };
}));
exports.default = router;
