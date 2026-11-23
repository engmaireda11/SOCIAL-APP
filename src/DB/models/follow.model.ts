import mongoose, { HydratedDocument } from 'mongoose';
import { RequestStatusEnum } from '../../common/enum/index.js';
import { IFollow } from '../../common/interface';

const followSchema = new mongoose.Schema<IFollow>(
  {
    follower: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    following: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: Number,
      enum: RequestStatusEnum,
      default: RequestStatusEnum.PENDING,
    },
  },
  { timestamps: true, strict: true, strictQuery: true },
);

followSchema.index({ follower: 1, following: 1 }, { unique: true });
followSchema.index({ following: 1, status: 1 }); 

export const FollowModel =
  (mongoose.models.Follow as mongoose.Model<IFollow>) ||
  mongoose.model<IFollow>('Follow', followSchema);
export type HFollow = HydratedDocument<IFollow>;