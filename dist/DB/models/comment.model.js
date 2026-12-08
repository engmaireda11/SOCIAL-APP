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
exports.CommentModel = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const post_model_js_1 = require("./post.model.js");
const soft_delete_plugin_js_1 = require("../plugins/soft-delete.plugin.js");
const commentSchema = new mongoose_1.Schema({
    folderId: { type: Number, required: true },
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
    createdBy: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    reactions: [post_model_js_1.reactionSchema],
    postId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "Post",
        required: true
    },
    commentId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "Comment",
    }
}, {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    strict: true,
    strictQuery: true,
    autoIndex: true,
});
commentSchema.virtual("replies", {
    localField: "_id",
    foreignField: "commentId",
    ref: "Comment",
    justOne: true
});
commentSchema.plugin(soft_delete_plugin_js_1.softDeletePlugin);
commentSchema.post("findOneAndUpdate", async function (comment) {
    const deletedAt = this.getUpdate()?.$set?.deletedAt;
    if (!comment || !deletedAt)
        return;
    const Comment = mongoose_1.default.model("Comment");
    const Notification = mongoose_1.default.model("Notification");
    const ids = [comment._id];
    let frontier = [comment._id];
    while (frontier.length) {
        const children = await Comment.find({ commentId: { $in: frontier } }).select("_id");
        frontier = children.map((c) => c._id);
        ids.push(...frontier);
    }
    if (ids.length > 1) {
        await Comment.updateMany({ _id: { $in: ids.slice(1) } }, { $set: { deletedAt } });
    }
    await Notification.updateMany({ targetModel: "Comment", targetId: { $in: ids } }, { $set: { deletedAt } });
});
exports.CommentModel = mongoose_1.default.models.Comment || mongoose_1.default.model("Comment", commentSchema);
