import {
  AccountStatusEnum,
  FriendRequestEnum,
  HashingApproachEnum,
  LogoutEnum,
  ProviderEnum,
  RequestStatusEnum,
} from "../../common/enum";
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "../../common/exceptions";
import {
  FollowRepository,
  FriendRequestRepository,
} from "../../common/repository";
import { UserRepository } from "../../common/repository/user.repository";
import { compare, encryption, hash } from "../../common/security";
import { CacheService, cacheService } from "../../common/service";
import {
  JwtPayloadType,
  TokenService,
  tokenServices,
} from "../../common/service";
import { toObjectId } from "../../common/utils/objectId";
import { ACCESS_TOKEN_EXPIRES_IN } from "../../config";
import { HUser } from "../../DB/models";
import {
  ChangePasswordDto,
  SearchDto,
  UpdateProfileDto,
  SendFriendRequestDto,
  acceptFriendRequestDto,
} from "./Dto/user.dto";
import {
  cloudServices,
  CloudServices,
} from "./../../common/service/cloud.service";
import { IUser } from "../../common/interface";
import { send } from "node:process";
import { IFriendRequest } from "../../common/interface";

const escapeRegex = (text: string): string =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export class UserService {
  private readonly tokenservices: TokenService;
  private readonly cacheservices: CacheService;
  private readonly userRepository: UserRepository;
  private readonly followRepository: FollowRepository;
  private readonly friendRequestRepository: FriendRequestRepository;
  private readonly cloudServices: CloudServices;
  constructor() {
    this.tokenservices = tokenServices;
    this.cacheservices = cacheService;
    this.cloudServices = cloudServices;
    this.userRepository = new UserRepository();
    this.followRepository = new FollowRepository();
    this.friendRequestRepository = new FriendRequestRepository();
  }
  async rotateToken(payload: JwtPayloadType, user: HUser, issuer: string) {
    const accessExpirsIn = (payload.iat + ACCESS_TOKEN_EXPIRES_IN) * 1000;
    const currentTime = Date.now() + 5 * 60000;
    if (currentTime < accessExpirsIn) {
      throw new ConflictException(
        "sorry we cannot create login credentials while current access token still within time range ",
      );
    }

    const data = await tokenServices.createLoginCredentails({ user, issuer });
    await tokenServices.createRevokeToken({ payload });
    return data;
  }

  async logout(
    payload: JwtPayloadType,
    user: HUser,
    { action = LogoutEnum.DEVICE }: { action: LogoutEnum },
  ) {
    switch (action) {
      case LogoutEnum.ALL:
        user.changeCredentailsTime = new Date();
        await user.save();
        await this.cacheservices.del({
          key: await this.cacheservices.keys({
            prefix: tokenServices.userBaseRevokeTokenKey({
              userId: payload.sub,
            }),
          }),
        });
        break;

      default:
        await this.tokenservices.createRevokeToken({ payload });
        break;
    }
    return;
  }

  async setPrivacy(user: HUser, isPrivate: boolean) {
    user.isPrivate = isPrivate;
    await user.save();

    if (!isPrivate) {
      await this.followRepository.updateMany({
        filter: { following: user._id, status: RequestStatusEnum.PENDING },
        update: { status: RequestStatusEnum.ACCEPTED },
        options: {},
      });
    }
    return { isPrivate };
  }

  async updateProfile(user: HUser, data: UpdateProfileDto) {
    const update: Record<string, any> = { ...data };
    if (data.phone) update.phone = await encryption(data.phone);

    return await this.userRepository.findByIdAndUpdate({
      id: user._id,
      update,
      options: { projection: { password: 0 } },
    });
  }

  async changePassword(
    user: HUser,
    { oldPassword, password }: ChangePasswordDto,
  ) {
    if (user.provider !== ProviderEnum.SYSTEM) {
      throw new BadRequestException("Google accounts have no password");
    }
    const match = await compare(
      oldPassword,
      user.password,
      HashingApproachEnum.ARGON2,
    );
    if (!match) throw new BadRequestException("Invalid old password");

    user.password = await hash({
      plainText: password,
      approach: HashingApproachEnum.ARGON2,
    });
    user.changeCredentailsTime = new Date(); // يبطّل كل الـ tokens القديمة
    await user.save();
  }

  async deleteAccount(user: HUser, password?: string) {
    if (user.provider === ProviderEnum.SYSTEM) {
      const match = await compare(
        password ?? "",
        user.password,
        HashingApproachEnum.ARGON2,
      );
      if (!match) throw new BadRequestException("Invalid password");
    }

    await this.userRepository.updateOne({
      filter: { _id: user._id },
      update: {
        status: AccountStatusEnum.ARCHIVED,
        changeCredentailsTime: new Date(),
      },
      options: {},
    });

    await this.followRepository.deleteMany({
      filter: { $or: [{ follower: user._id }, { following: user._id }] },
    });
    await this.cloudServices.deleteFolderByPrefix({
      Prefix: `User/${user._id.toString()}`,
    });
  }

  async getProfile(viewer: HUser, id: string) {
    const target = await this.userRepository.findById({ id: toObjectId(id) });
    if (!target) throw new NotFoundException("User not found");

    const isOwner = viewer._id.equals(target._id);
    const relation = isOwner
      ? null
      : await this.followRepository.findOne({
          filter: { follower: viewer._id, following: target._id },
        });

    const followStatus = isOwner
      ? "self"
      : !relation
        ? "none"
        : relation.status === RequestStatusEnum.ACCEPTED
          ? "following"
          : "pending";

    const canView =
      !target.isPrivate ||
      isOwner ||
      relation?.status === RequestStatusEnum.ACCEPTED;

    const [followersCount, followingCount] = await Promise.all([
      this.followRepository.countDocuments({
        filter: { following: target._id, status: RequestStatusEnum.ACCEPTED },
      }),
      this.followRepository.countDocuments({
        filter: { follower: target._id, status: RequestStatusEnum.ACCEPTED },
      }),
    ]);

    const base = {
      id: target._id,
      firstname: target.firstname,
      lastname: target.lastname,
      image: target.image,
      isPrivate: target.isPrivate,
      followStatus,
      followersCount,
      followingCount,
      canView,
    };

    return canView
      ? { ...base, coverImage: target.coverImage, createdAt: target.createdAt }
      : base;
  }

  async search(user: HUser, { q, page, limit }: SearchDto) {
    const conditions = q
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 3)
      .map((word) => {
        const re = new RegExp("^" + escapeRegex(word), "i");
        return { $or: [{ firstname: re }, { lastname: re }] };
      });

    return await this.userRepository.paginate({
      filter: {
        _id: { $ne: user._id },
        confirmEmail: { $exists: true },
        $and: conditions,
      },
      options: {
        select: "firstname lastname image isPrivate",
        sort: { firstname: 1, lastname: 1 },
      },
      page,
      limit,
    });
  }

  async suggestions(user: HUser, limit = 20) {
    const relations = await this.followRepository.find({
      filter: { follower: user._id },
      options: { select: "following status" },
    });
    const excluded = [user._id, ...relations.map((r) => r.following)];
    const myFollowing = relations
      .filter((r) => r.status === RequestStatusEnum.ACCEPTED)
      .map((r) => r.following);

    let suggestions: any[] = [];

    if (myFollowing.length) {
      suggestions = await this.followRepository.aggregate([
        {
          $match: {
            follower: { $in: myFollowing },
            status: RequestStatusEnum.ACCEPTED,
            following: { $nin: excluded },
          },
        },
        { $group: { _id: "$following", mutualCount: { $sum: 1 } } },
        { $sort: { mutualCount: -1 } },
        { $limit: limit },
        {
          $lookup: {
            from: "users",
            localField: "_id",
            foreignField: "_id",
            as: "user",
          },
        },
        { $unwind: "$user" },

        {
          $match: {
            "user.status": AccountStatusEnum.ACTIVE,
            "user.confirmEmail": { $exists: true },
          },
        },
        {
          $project: {
            _id: 0,
            id: "$user._id",
            firstname: "$user.firstname",
            lastname: "$user.lastname",
            image: "$user.image",
            isPrivate: "$user.isPrivate",
            mutualCount: 1,
          },
        },
      ]);
    }

    if (suggestions.length < limit) {
      const have = suggestions.map((s) => s.id);
      const filler = await this.userRepository.find({
        filter: {
          _id: { $nin: [...excluded, ...have] },
          confirmEmail: { $exists: true },
        },
        options: {
          select: "firstname lastname image isPrivate",
          sort: { createdAt: -1 },
          limit: limit - suggestions.length,
        },
      });
      suggestions.push(
        ...filler.map((u) => ({
          id: u._id,
          firstname: u.firstname,
          lastname: u.lastname,
          image: u.image,
          isPrivate: u.isPrivate,
          mutualCount: 0,
        })),
      );
    }

    return suggestions;
  }

  async profileImage(
    {
      ContentType,
      OriginalFileName,
    }: { ContentType: string; OriginalFileName: string },
    user: HUser,
  ): Promise<string> {
    //user.image = await this.cloudServices.uploadAsset({file,path:`User/${user._id.toString()}/profile`})

    const { Key, url } =
      await this.cloudServices.createPresignedUploadAssetLink({
        ContentType,
        OriginalFileName,
        path: `User/${user._id.toString()}/profile`,
      });
    // user.image = Key as string;
    // await user.save();

    return url;
  }
  // async profileImage (file:Express.Multer.File,user:HUser):Promise<IUser>{
  //   //user.image = await this.cloudServices.uploadAsset({file,path:`User/${user._id.toString()}/profile`})
  //   const oldImage = user.image
  //   const {Key}= await this.cloudServices.uploadLargeAsset({file,path:`User/${user._id.toString()}/profile`})
  //   user.image= Key as string
  //    await user.save()
  //    if(oldImage?.length){
  //     await this.cloudServices.deleteAsset({Key:oldImage})
  //    }
  //    return user.toJSON()

  // }
  async coverImages(files: Express.Multer.File[], user: HUser): Promise<IUser> {
    //user.image = await this.cloudServices.uploadAsset({file,path:`User/${user._id.toString()}/profile`})
    const oldCoverImage = user.coverImage || [];

    user.coverImage = await this.cloudServices.uploadAssets({
      files,
      path: `User/${user._id.toString()}/cover`,
    });
    await user.save();
    if (oldCoverImage?.length) {
      await this.cloudServices.deleteAssets({ Keys: oldCoverImage });
    }
    return user.toJSON();
  }

  async sendFriendRequest(
    sender: HUser,
    { receiverId, note }: SendFriendRequestDto,
  ): Promise<IFriendRequest> {
    if (sender._id.equals(receiverId)) {
      throw new BadRequestException(
        "You cannot send a friend request to yourself",
      );
    }

    const receiver = await this.userRepository.findOne({
      filter: { _id: receiverId },
    });
    if (!receiver) {
      throw new NotFoundException("Receiver Is Not Exist");
    }
    const duplicatedRequest = await this.friendRequestRepository.findOne({
      filter: {
        receiverId: { $in: [receiverId, sender._id] },
        senderId: { $in: [receiverId, sender._id] },
      },
    });

    if (duplicatedRequest) {
      throw new ConflictException("Request Already Exist");
    }

    const request = await this.friendRequestRepository.create({
      data: {
        receiverId: receiver._id,
        senderId: sender._id,
        note,
      },
    });

    return request.toJSON();
  }

  async acceptFriendRequest(
    user: HUser,
    { friendRequesId }: acceptFriendRequestDto,
  ): Promise<IFriendRequest> {
    const request = await this.friendRequestRepository.findOneAndUpdate({
      filter: {
        _id: friendRequesId,
        status: FriendRequestEnum.PENDING,
        receiverId: user._id,
      },
      update: {
        status: FriendRequestEnum.ACCEPTED,
      },
    });

    if (!request) {
      throw new NotFoundException("Invalid Request");
    }

    await Promise.all([
      this.userRepository.updateOne({
        filter: { _id: request.receiverId },
        update: {
          $addToSet: {
            friends: request.senderId,
          },
        },
      }),
      this.userRepository.updateOne({
        filter: { _id: request.senderId },
        update: {
          $addToSet: {
            friends: request.receiverId,
          },
        },
      }),
    ]);

    return request.toJSON();
  }
  async cancelFriendRequest(
    user: HUser,
    { friendRequesId }: acceptFriendRequestDto,
  ): Promise<IFriendRequest> {
    const request = await this.friendRequestRepository.findOneAndDelet({
      filter: {
        _id: friendRequesId,
        status: FriendRequestEnum.PENDING,
    $or: [
  { senderId: user._id },
  { receiverId: user._id }
],
      },
    });

    if (!request) {
      throw new NotFoundException("Invalid Request");
    }

    return request.toJSON();
  }
}

export default new UserService();
