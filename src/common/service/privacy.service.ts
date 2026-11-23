import mongoose from 'mongoose';
import { FollowRepository } from '../repository';
import { RequestStatusEnum } from '../enum';
import { HUser } from '../../DB/models/user.model';

export class PrivacyService {
  private readonly followRepository = new FollowRepository();

  async isFollowing(
    viewerId: mongoose.Types.ObjectId,
    targetId: mongoose.Types.ObjectId,
  ): Promise<boolean> {
    const relation = await this.followRepository.findOne({
      filter: {
        follower: viewerId,
        following: targetId,
        status: RequestStatusEnum.ACCEPTED,
      },
    });
    return !!relation;
  }

  async canView({ viewer, target }: { viewer: HUser; target: HUser }): Promise<boolean> {
    if (!target.isPrivate) return true;
    if (viewer._id.equals(target._id)) return true;
    return await this.isFollowing(viewer._id, target._id);
  }
}

export const privacyService = new PrivacyService();