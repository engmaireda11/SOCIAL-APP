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
const follow_service_1 = __importDefault(require("./follow.service"));
const validators = __importStar(require("./follow.validation"));
const router = (0, express_1.Router)({ strict: true, caseSensitive: true });
router.use((0, middleware_1.authentication)());
router.get('/requests', (0, middleware_1.validation)(validators.paginationQuery), (0, middleware_1.responseFormatter)(async (req) => {
    const { page, limit } = req.validate.data.query;
    return { data: await follow_service_1.default.incomingRequests(req.user, { page, limit }) };
}));
router.patch('/requests/:followId', (0, middleware_1.validation)(validators.respondRequest), (0, middleware_1.responseFormatter)(async (req) => {
    const { followId } = req.validate.data.params;
    const { action } = req.validate.data.body;
    return { data: await follow_service_1.default.respond(req.user, followId, action) };
}));
router.get('/:userId/followers', (0, middleware_1.validation)(validators.userList), (0, middleware_1.responseFormatter)(async (req) => {
    const { userId } = req.validate.data.params;
    const { page, limit } = req.validate.data.query;
    return { data: await follow_service_1.default.followers(req.user, userId, { page, limit }) };
}));
router.get('/:userId/following', (0, middleware_1.validation)(validators.userList), (0, middleware_1.responseFormatter)(async (req) => {
    const { userId } = req.validate.data.params;
    const { page, limit } = req.validate.data.query;
    return { data: await follow_service_1.default.following(req.user, userId, { page, limit }) };
}));
router.post('/:userId', (0, middleware_1.validation)(validators.userIdParam), (0, middleware_1.responseFormatter)(async (req) => {
    const data = await follow_service_1.default.follow(req.user, req.validate.data.params.userId);
    return { status: 201, data };
}));
router.delete('/:userId', (0, middleware_1.validation)(validators.userIdParam), (0, middleware_1.responseFormatter)(async (req) => {
    await follow_service_1.default.unfollow(req.user, req.validate.data.params.userId);
    return {};
}));
exports.default = router;
