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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostModel = exports.reactionSchema = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const enum_1 = require("../../common/enum");
const soft_delete_plugin_js_1 = require("../plugins/soft-delete.plugin.js");
exports.reactionSchema = new mongoose_1.Schema({
    createdBy: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    postId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "Post",
        required: true,
    },
    emoji: {
        type: Number,
        enum: enum_1.EmojiEnum,
        required: true,
        default: enum_1.EmojiEnum.LIKE,
    },
}, {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    strict: true,
    strictQuery: true,
    autoIndex: true,
});
const postSchema = new mongoose_1.Schema({
    folderId: { type: Number, required: true },
    sharedBy: [{ type: mongoose_1.default.Schema.Types.ObjectId, ref: "User" }],
    mentions: [{ type: mongoose_1.default.Schema.Types.ObjectId, ref: "User" }],
    attachments: [{ type: String }],
    content: {
        type: String,
        minLength: 5,
        maxLength: 5000,
        required: function () {
            return !this.attachments || this.attachments.length === 0;
        },
    },
    allowShare: { type: Boolean, default: true },
    createdBy: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    privacy: {
        type: Number,
        enum: enum_1.PostPrivacyEnum,
        default: enum_1.PostPrivacyEnum.PUBLIC,
    },
    reactions: [exports.reactionSchema],
}, {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    strict: true,
    strictQuery: true,
    autoIndex: true,
});
postSchema.virtual("comments", {
    ref: "Comment",
    localField: "_id",
    foreignField: "postId",
    justOne: true,
});
postSchema.plugin(soft_delete_plugin_js_1.softDeletePlugin);
postSchema.post("findOneAndUpdate", async function (post) {
    const deletedAt = this.getUpdate()?.$set?.deletedAt;
    if (!post || !deletedAt)
        return;
    const Comment = mongoose_1.default.model("Comment");
    const Notification = mongoose_1.default.model("Notification");
    const commentIds = (await Comment.find({ postId: post._id }).select("_id")).map((c) => c._id);
    await Comment.updateMany({ postId: post._id }, { $set: { deletedAt } });
    await Notification.updateMany({
        $or: [
            { targetModel: "Post", targetId: post._id },
            { targetModel: "Comment", targetId: { $in: commentIds } },
        ],
    }, { $set: { deletedAt } });
});
exports.PostModel = mongoose_1.default.models.Post || mongoose_1.default.model("Post", postSchema);
