"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const index_js_1 = require("../../common/enum/index.js");
const soft_delete_plugin_js_1 = require("../plugins/soft-delete.plugin.js");
const notificationSchema = new mongoose_1.default.Schema({
    recipientId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    senderId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    type: {
        type: String,
        enum: Object.values(index_js_1.NotificationTypeEnum),
        required: true,
    },
    targetId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        required: true,
        refPath: "targetModel",
    },
    targetModel: {
        type: String,
        enum: Object.values(index_js_1.NotificationTargetEnum),
        required: true,
    },
    isSeen: { type: Boolean, default: false },
    seenAt: { type: Date, default: null },
}, { timestamps: true, strict: true, strictQuery: true });
notificationSchema.index({ recipientId: 1, createdAt: -1 });
notificationSchema.index({ recipientId: 1, isSeen: 1 });
notificationSchema.plugin(soft_delete_plugin_js_1.softDeletePlugin);
exports.NotificationModel = mongoose_1.default.models.Notification ||
    mongoose_1.default.model("Notification", notificationSchema);
