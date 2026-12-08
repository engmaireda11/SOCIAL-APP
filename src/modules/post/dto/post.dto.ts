import {z} from"zod"
import { createPost, postReaction, updatePost } from "../post.validation.js"
import { listPosts } from './../post.validation';

export type createPostDto = z.infer<ReturnType<typeof createPost>>
export type updatePostDto = z.infer<ReturnType<typeof updatePost>>
export type listPostsDto = z.infer<ReturnType<typeof listPosts>>
export type postReactionDto = z.infer<ReturnType<typeof postReaction>>
