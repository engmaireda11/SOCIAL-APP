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
const authentication_service_js_1 = __importDefault(require("./authentication.service.js"));
const middleware_1 = require("../../middleware");
const validators = __importStar(require("./authentication.validation.js"));
const isseuer_js_1 = require("../../common/utils/isseuer.js");
const router = (0, express_1.Router)({ strict: true, caseSensitive: true });
router.post('/signup-with-gmail', (0, middleware_1.responseFormatter)(async (req, res, next) => {
    console.log({ data: req.validate.data.body });
    const { data, status } = await authentication_service_js_1.default.signupWithGmail(req.body, (0, isseuer_js_1.getIssuer)(req));
    return { status, data };
}));
router.post('/signup', (0, middleware_1.validation)(validators.signup), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    console.log({ data: req.validate.data.body });
    const data = await authentication_service_js_1.default.signup(req.validate.data.body);
    return { status: 201, data };
}));
router.post('/login', (0, middleware_1.validation)(validators.login), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await authentication_service_js_1.default.login(req.validate.data.body, (0, isseuer_js_1.getIssuer)(req));
    return { status: 201, data };
}));
router.patch("/confirm-email", (0, middleware_1.validation)(validators.confirmEmail), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await authentication_service_js_1.default.confirmEmail(req.body);
}));
router.patch("/resend-confirm-email", (0, middleware_1.validation)(validators.resendConfirmEmail), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await authentication_service_js_1.default.resendConfirmEmail(req.body);
}));
router.post("/request-forget-password-code", (0, middleware_1.validation)(validators.resendConfirmEmail), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await authentication_service_js_1.default.requestForgotPasswordCode(req.body);
    return ({ status: 201, data });
}));
router.post("/verify-forgot-password", (0, middleware_1.validation)(validators.confirmEmail), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await authentication_service_js_1.default.verifyForgotPasswordCode(req.body);
    return ({ status: 200, data });
}));
router.patch("/reset-forgot-password", (0, middleware_1.validation)(validators.resetForgotPassword), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await authentication_service_js_1.default.resetForgotPassword(req.body);
    return ({ status: 200, data });
}));
exports.default = router;
