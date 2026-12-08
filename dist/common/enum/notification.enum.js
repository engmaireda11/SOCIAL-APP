"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationTargetEnum = exports.NotificationTypeEnum = void 0;
var NotificationTypeEnum;
(function (NotificationTypeEnum) {
    NotificationTypeEnum["NEW_FOLLOWER"] = "new_follower";
    NotificationTypeEnum["FOLLOW_REQUEST"] = "follow_request";
    NotificationTypeEnum["FOLLOW_ACCEPTED"] = "follow_accepted";
    NotificationTypeEnum["FRIEND_REQUEST"] = "friend_request";
    NotificationTypeEnum["FRIEND_ACCEPTED"] = "friend_accepted";
    NotificationTypeEnum["POST_COMMENT"] = "post_comment";
    NotificationTypeEnum["COMMENT_REPLY"] = "comment_reply";
    NotificationTypeEnum["POST_REACTION"] = "post_reaction";
    NotificationTypeEnum["MENTION"] = "mention";
})(NotificationTypeEnum || (exports.NotificationTypeEnum = NotificationTypeEnum = {}));
var NotificationTargetEnum;
(function (NotificationTargetEnum) {
    NotificationTargetEnum["USER"] = "User";
    NotificationTargetEnum["POST"] = "Post";
    NotificationTargetEnum["COMMENT"] = "Comment";
})(NotificationTargetEnum || (exports.NotificationTargetEnum = NotificationTargetEnum = {}));
