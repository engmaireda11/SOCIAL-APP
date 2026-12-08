import z from "zod";
import { acceptFriendRequest, changePassword, search, sendFriendRequest, updateProfile } from "../user.validation.js";



export type UpdateProfileDto = z.infer<ReturnType<typeof updateProfile>>['body'];
export type ChangePasswordDto = z.infer<ReturnType<typeof changePassword>>['body'];
export type SendFriendRequestDto = z.infer<ReturnType<typeof sendFriendRequest>>['body'];
export type SearchDto = z.infer<ReturnType<typeof search>>['query'];
export type acceptFriendRequestDto = z.infer<ReturnType<typeof acceptFriendRequest>>['params'];