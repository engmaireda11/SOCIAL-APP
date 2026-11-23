import mongoose from 'mongoose';
import { UserRepository } from '../repository/user.repository';
import { cacheService, CacheService } from './cache.service';
import jwt, { JwtPayload, Secret, SignOptions } from 'jsonwebtoken';
import {
  ACCESS_ADMIN_TOKEN_SIGNATURE,
  ACCESS_TOKEN_EXPIRES_IN,
  ACCESS_USER_TOKEN_SIGNATURE,
  REFRESH_ADMIN_TOKEN_SIGNATURE,
  REFRESH_TOKEN_EXPIRES_IN,
  REFRESH_USER_TOKEN_SIGNATURE,
} from '../../config.js';
import { RoleEnum } from '../enum';
import { TokenTypeEnum } from '../enum';
import { BadRequestException, NotFoundException, UnothorizeException } from '../exceptions/domain.exception';
import { toObjectId } from '../utils/objectId';
import { HUser } from '../../DB/models/user.model';
import { randomUUID } from 'node:crypto';
import { compare } from '../security/hash.security';
import { HashingApproachEnum } from '../enum';

type UserIdType = mongoose.Types.ObjectId | string;

export type JwtPayloadType = JwtPayload & {
  sub: string;
  aud: number[];
  jti: string;
  iat :number
};

export class TokenService {
  private readonly userRepository: UserRepository;
  private readonly cacheService: CacheService;
  constructor() {
    this.userRepository = new UserRepository();
    this.cacheService = cacheService;
  }
  userBaseKey({ userId }: { userId: UserIdType }): string {
    return `User::${userId.toString()}`;
  }
  userBaseRevokeTokenKey({ userId }: { userId: UserIdType }): string {
    return `${this.userBaseKey({ userId })}::Revoke_Token`;
  }
  userRevokeTokenKey({
    userId,
    jti,
  }: {
    userId: UserIdType;
    jti: string;
  }): string {
    return `${this.userBaseRevokeTokenKey({ userId })}::${jti}`;
  }

  async createToken({
    payload,
    options,
    secret = ACCESS_USER_TOKEN_SIGNATURE,
  }: {
    payload: string | Buffer | object ;
    options?: SignOptions ;
    secret?: Secret;
  }): Promise<string> {
    return jwt.sign(payload, secret, options);
  }

  async verifyToken({
    token,

    secret = ACCESS_USER_TOKEN_SIGNATURE,
  }: {
    token: string;
    secret?: Secret;
  }): Promise<JwtPayloadType> {
    return jwt.verify(token, secret) as JwtPayloadType;
  }

  async getTokenSignature({
    role = RoleEnum.USER,
  }: {
    role?: RoleEnum;
  }): Promise<{
    accessSignature: string;
    refreshSignature: string;
  }> {
    let signatures: {
      accessSignature: string;
      refreshSignature: string;
    };

    switch (role) {
      case RoleEnum.USER:
        signatures = {
          accessSignature: ACCESS_USER_TOKEN_SIGNATURE,
          refreshSignature: REFRESH_USER_TOKEN_SIGNATURE,
        };
        break;
      case RoleEnum.ADMIN:
        signatures = {
          accessSignature: ACCESS_ADMIN_TOKEN_SIGNATURE,
          refreshSignature: REFRESH_ADMIN_TOKEN_SIGNATURE,
        };
        break;
    }
    return signatures;
  }

  async getSignature({
    tokenType = TokenTypeEnum.ACCESS,
    role = RoleEnum.USER,
  }: {
    tokenType: TokenTypeEnum;
    role?: RoleEnum;
  }): Promise<string> {
    const signaturs = await this.getTokenSignature({ role });
    return tokenType == TokenTypeEnum.ACCESS
      ? signaturs.accessSignature
      : signaturs.refreshSignature;
  }

  async decodeToken({
    authorization,
    tokenType = TokenTypeEnum.ACCESS,
  }: {
    authorization: string;
    tokenType?: TokenTypeEnum;
  }):Promise<{user:HUser,payload:JwtPayloadType}> {


    const decoded  = jwt.decode(authorization) as JwtPayloadType
    if (!decoded.aud?.length) {
      throw  new BadRequestException('Missing Token Payload');
    }

    const payload = await this.verifyToken({
      token: authorization,
      secret: await this.getSignature({ tokenType, role: decoded.aud[0] as unknown as RoleEnum }),
    });
    if (!payload?.sub) {
      throw new BadRequestException('Missing Token Payload');
    }
    if (
      await this.cacheService.exist({
        key: this.userRevokeTokenKey({ userId: payload.sub, jti: payload.jti }),
      })
    ) {
      throw  new UnothorizeException('Expired login Credentails');
    }
    const user = await this.userRepository.findById({  id: toObjectId( payload.sub)});

    if (!user) {
      throw new NotFoundException('Invaild user Id');
    }

    if ((user.changeCredentailsTime ? new Date(user.changeCredentailsTime).getTime() : 0) > payload.iat * 1000) {
      throw new UnothorizeException('Expired login Credentails');
    }

    return { user, payload };
  }

async createLoginCredentails ({
    user,
    issuer,
  
  }:{user:HUser,
    issuer:string,
    }):Promise<{ accessToken:string, refreshToken:string }> {
    const { accessSignature, refreshSignature } = await this.getTokenSignature({
      role: user.role,
    });
  const jwtid =randomUUID()

    const accessToken = await this.createToken({
      payload: {},
      secret: accessSignature,
      options: {
        subject:user.id,
        issuer,
        audience: [user.role] as unknown as string[],
        expiresIn: ACCESS_TOKEN_EXPIRES_IN,
        jwtid
      },
    });
    const refreshToken = await this.createToken({
      payload: {},

      options: {
       subject:user.id,
        issuer,
        audience: [user.role] as unknown as string[],
        expiresIn: REFRESH_TOKEN_EXPIRES_IN,
        jwtid
      },
      secret: refreshSignature,
    });
    console.log({ accessSignature, refreshSignature });

    return { accessToken, refreshToken };
  };

  async createRevokeToken ({payload}:{payload:JwtPayloadType}){
     const consumedTime = (Math.ceil(Date.now() / 1000) - payload.iat);
    const refreshExpiresIn = payload.iat + REFRESH_TOKEN_EXPIRES_IN;
    const ttl = refreshExpiresIn - consumedTime;
    await this.cacheService.set({
      key: this.userRevokeTokenKey({userId:payload.sub,jti:payload.jti}),
      value: payload.jti,
      ttl,
    });
    return;
  }

 async basicAuth ({ email, password }:{ email:string, password:string })  {
    const user = await this.userRepository.findOne({
      
      filter: { email },
    });
    if (!user) {
      throw  new NotFoundException("not Exists");
    }

    const match = await compare(
      password,
      user.password,
      HashingApproachEnum.ARGON2,
    );
    //console.log({ FE_PASSWRD: password, hash: user.password, match });

    if (!match) {
      throw new NotFoundException("not Exists");
    }
    return user
  };
}

export const tokenServices = new TokenService();
