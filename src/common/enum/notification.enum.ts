export enum NotificationTypeEnum {
  NEW_FOLLOWER = "new_follower",
  FOLLOW_REQUEST = "follow_request",
  FOLLOW_ACCEPTED = "follow_accepted",
  FRIEND_REQUEST = "friend_request",
  FRIEND_ACCEPTED = "friend_accepted",
  POST_COMMENT = "post_comment",
  COMMENT_REPLY = "comment_reply",
  POST_REACTION = "post_reaction",
  MENTION = "mention",
}

export enum NotificationTargetEnum {
  USER = "User",
  POST = "Post",
  COMMENT = "Comment",
}