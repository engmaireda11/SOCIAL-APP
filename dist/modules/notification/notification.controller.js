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
const notification_service_1 = __importDefault(require("./notification.service"));
const validators = __importStar(require("./notification.validation"));
const router = (0, express_1.Router)({ strict: true, caseSensitive: true });
router.use((0, middleware_1.authentication)());
router.post("/", (0, middleware_1.validation)(validators.createNotification), (0, middleware_1.responseFormatter)(async (req) => {
    const data = await notification_service_1.default.send(req.user, req.validate.data.body);
    return { data };
}));
router.get("/", (0, middleware_1.validation)(validators.listNotifications), (0, middleware_1.responseFormatter)(async (req) => {
    const data = await notification_service_1.default.list(req.user, req.validate.data.query);
    return { data };
}));
router.get("/sent", (0, middleware_1.validation)(validators.listSent), (0, middleware_1.responseFormatter)(async (req) => {
    const data = await notification_service_1.default.sent(req.user, req.validate.data.query);
    return { data };
}));
router.get("/unread-count", (0, middleware_1.responseFormatter)(async (req) => {
    const data = await notification_service_1.default.unreadCount(req.user);
    return { data };
}));
router.patch("/read-all", (0, middleware_1.responseFormatter)(async (req) => {
    const data = await notification_service_1.default.markAllRead(req.user);
    return { data };
}));
router.delete("/", (0, middleware_1.responseFormatter)(async (req) => {
    const data = await notification_service_1.default.removeAll(req.user);
    return { data };
}));
router.get("/:notificationId", (0, middleware_1.validation)(validators.notificationIdParam), (0, middleware_1.responseFormatter)(async (req) => {
    const data = await notification_service_1.default.getOne(req.user, req.validate.data.params.notificationId);
    return { data };
}));
router.patch("/:notificationId/read", (0, middleware_1.validation)(validators.notificationIdParam), (0, middleware_1.responseFormatter)(async (req) => {
    const data = await notification_service_1.default.markRead(req.user, req.validate.data.params.notificationId);
    return { data };
}));
router.patch("/:notificationId/unread", (0, middleware_1.validation)(validators.notificationIdParam), (0, middleware_1.responseFormatter)(async (req) => {
    const data = await notification_service_1.default.markUnread(req.user, req.validate.data.params.notificationId);
    return { data };
}));
router.delete("/:notificationId", (0, middleware_1.validation)(validators.notificationIdParam), (0, middleware_1.responseFormatter)(async (req) => {
    await notification_service_1.default.remove(req.user, req.validate.data.params.notificationId);
    return {};
}));
exports.default = router;
