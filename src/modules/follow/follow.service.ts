import { RequestStatusEnum } from '../../common/enum';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '../../common/exceptions';
import { FollowRepository, UserRepository } from '../../common/repository';
import { privacyService } from '../../common/service';
import { toObjectId } from '../../common/utils/objectId';
import { HUser } from '../../DB/models';

type PageQuery = { page: number; limit: number };

const SAFE_USER_FIELDS = 'firstname lastname image isPrivate';

export class FollowService {
  private readonly followRepository = new FollowRepository();
  private readonly userRepository = new UserRepository();

  private async getUser(id: string): Promise<HUser> {
    const user = await this.userRepository.findById({ id: toObjectId(id) });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async follow(user: HUser, targetId: string) {
    const target = await this.getUser(targetId);
    if (target._id.equals(user._id)) {
      throw new BadRequestException("You can't follow yourself");
    }

    const exists = await this.followRepository.findOne({
      filter: { follower: user._id, following: target._id },
    });
    if (exists) {
      throw new ConflictException(
        exists.status === RequestStatusEnum.ACCEPTED
          ? 'Already following'
          : 'Follow request already pending',
      );
    }

    try {
      return await this.followRepository.createOne({
        data: {
          follower: user._id,
          following: target._id,
          status: target.isPrivate
            ? RequestStatusEnum.PENDING
            : RequestStatusEnum.ACCEPTED,
        },
      });
    } catch (error: any) {
      if (error?.code === 11000) throw new ConflictException('Already following');
      throw error;
    }
  }

  async unfollow(user: HUser, targetId: string) {
    const result = await this.followRepository.deleteOne({
      filter: { follower: user._id, following: toObjectId(targetId) },
    });
    if (!result.deletedCount) {
      throw new NotFoundException('You are not following this user');
    }
  }

  async incomingRequests(user: HUser, { page, limit }: PageQuery) {
    return await this.followRepository.paginate({
      filter: { following: user._id, status: RequestStatusEnum.PENDING },
      options: {
        populate: [{ path: 'follower', select: SAFE_USER_FIELDS }],
        sort: { createdAt: -1 },
      },
      page,
      limit,
    });
  }

  async respond(user: HUser, followId: string, action: 'accept' | 'reject') {
    // following: user._id مهم عشان محدش يقبل أو يرفض طلبات حد تاني
    const request = await this.followRepository.findOne({
      filter: {
        _id: toObjectId(followId),
        following: user._id,
        status: RequestStatusEnum.PENDING,
      },
    });
    if (!request) throw new NotFoundException('Follow request not found');

    if (action === 'accept') {
      request.status = RequestStatusEnum.ACCEPTED;
      await request.save();
      return request;
    }
    await this.followRepository.deleteOne({ filter: { _id: request._id } });
    return;
  }

  async followers(viewer: HUser, userId: string, { page, limit }: PageQuery) {
    const target = await this.getUser(userId);
    if (!(await privacyService.canView({ viewer, target }))) {
      throw new ForbiddenException('This account is private');
    }
    return await this.followRepository.paginate({
      filter: { following: target._id, status: RequestStatusEnum.ACCEPTED },
      options: {
        populate: [{ path: 'follower', select: SAFE_USER_FIELDS }],
        sort: { createdAt: -1 },
      },
      page,
      limit,
    });
  }

  async following(viewer: HUser, userId: string, { page, limit }: PageQuery) {
    const target = await this.getUser(userId);
    if (!(await privacyService.canView({ viewer, target }))) {
      throw new ForbiddenException('This account is private');
    }
    return await this.followRepository.paginate({
      filter: { follower: target._id, status: RequestStatusEnum.ACCEPTED },
      options: {
        populate: [{ path: 'following', select: SAFE_USER_FIELDS }],
        sort: { createdAt: -1 },
      },
      page,
      limit,
    });
  }
}

export default new FollowService();