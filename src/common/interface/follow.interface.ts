import mongoose from 'mongoose';
import { RequestStatusEnum } from '../enum';

export interface IFollow {
  follower: mongoose.Types.ObjectId;
  following: mongoose.Types.ObjectId;
  status: RequestStatusEnum;
  createdAt?: Date;
  updatedAt?: Date;
}