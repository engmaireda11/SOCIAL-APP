import mongoose from "mongoose";
import { AccountStatusEnum, GenderEnum, ProviderEnum, RoleEnum } from "../enum";


export interface IUser {
    firstname: string;
    lastname: string;
    username?: string;
    email: string;
    password: string;
    role:RoleEnum;
    provider:ProviderEnum;
    phone?:string;
    DOB?:string;
    confirmEmail?:string;
    coverImage?:string[];
    image?:string;
    changeCredentailsTime?:Date;
    gender:GenderEnum;
    createdAt?:Date;
    updatedAt?:Date;
    status:AccountStatusEnum;
    changeStatusAt?:Date;
     isPrivate:boolean;
     friends:mongoose.Types.ObjectId[]|IUser[]


   // _id:mongoose.Types.ObjectId


}