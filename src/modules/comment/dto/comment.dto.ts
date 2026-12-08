import { z } from "zod";
// import { listComment, CommentReaction, updateComment } from "../comment.validation.js";
import {   createComment, createReply} from "../comment.validation.js";

export type createCommentDto = z.infer<ReturnType<typeof createComment>>;
export type createReplyDto = z.infer<ReturnType<typeof createReply>>;

