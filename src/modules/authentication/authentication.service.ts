import { Model } from 'mongoose';
import {
  ApplicationException,
  BadRequestException,
  ConflictException,
  NotFoundException,
  TwoManyRequstException,
} from '../../common/exceptions';
import {
  ConfirmEmailDto,
  LogindDto,
  ResendConfirmEmailDto,
  ResetForgotPasswordDto,
  SignupDto,
} from './dto/authentication.dto';
import { IUser } from '../../common/interface';
import { HUser, UserModel } from '../../DB/models';
import { UserRepository } from '../../common/repository';
import { cacheService, CacheService } from '../../common/service';
import { compare, encryption, hash } from '../../common/security';
import {
  EmailSubjectEnum,
  HashingApproachEnum,
  ProviderEnum,
} from '../../common/enum';
import {
  UserEmailKey,
  UserEmailTrailsKey,
} from '../../common/utils/email/send.email';
import { createOTP } from '../../common/utils/otp';
import { eventEmail } from '../../common/utils/email/email.event';
import { email } from 'zod';
import { TokenService, tokenServices } from './../../common/service';
import { ILoginResponse } from './entities/authentication.entity.js';
import {OAuth2Client, TokenPayload} from 'google-auth-library'
import { WEB_CLIENT_IDS } from '../../config.js';
import { NotificationService ,notificationService } from './../../common/service/notification.service';


export class AuthenticationServices {
  private userRepository: UserRepository;
  private cacheService: CacheService;
  private tokenServices: TokenService;
  private client :OAuth2Client
  private notificationService:NotificationService

  constructor() {
    this.userRepository = new UserRepository();
    this.cacheService = cacheService;
    this.tokenServices = tokenServices;
    this.notificationService =notificationService
    this.client =new OAuth2Client();
  }

  async sendEmailOtp({
    email,
    subject,
    expirsIn = 120,
    maxTrials = 15,
    blockInSeconds = 300,
    title,
  }: {
    email: string;
    subject: EmailSubjectEnum;
    expirsIn?: number;
    maxTrials?: number;
    blockInSeconds?: number;
    title?: string;
  }) {
    const existsOTP_TTL = await this.cacheService.ttl({
      key: UserEmailKey({ email, subject }),
    });
    if (existsOTP_TTL > 0) {
      throw new ConflictException(
        `Sorry we cannot create otp while exists one still valid please try agin later after ${existsOTP_TTL}s`,
      );
    }
    const olddTrails =
      (await this.cacheService.get({
        key: UserEmailTrailsKey({ email, subject }),
      })) ?? 0;
    if (olddTrails >= maxTrials) {
      throw new TwoManyRequstException('max otp trails has been reached');
    }

    const code = createOTP();
    await this.cacheService.set({
      key: UserEmailKey({
        email,
        subject,
      }),
      value: await hash({
        plainText: code.toString(),
      }),
      ttl: expirsIn,
    });

    const currentTrails = await this.cacheService.incrBy({
      key: UserEmailTrailsKey({ email, subject }),
    });
    if (currentTrails === 3) {
      await this.cacheService.expire({
        key: UserEmailTrailsKey({ email, subject }),
        ttl: blockInSeconds,
      });
    }

    eventEmail.emit('sendEmail', {
      recipients: { to: email },
      subject,
      data: { code: code, title: title ?? subject },
    });
  }

  async signup({
    email,
    password,
    username,
    phone,
  }: SignupDto['body']): Promise<IUser> {
    // console.log({ email, password, username });

    const duplicatesAccount = await this.userRepository.findOne({
      filter: { email },
    });
    if (duplicatesAccount) {
      throw new ConflictException('Email Exists');
    }

    const account = await this.userRepository.createOne({
      data: {
        email,
        password: await hash({
          plainText: password,
          approach: HashingApproachEnum.ARGON2,
        }),
        username,
        phone: await encryption(phone),
      },
    });

    await this.sendEmailOtp({ email, subject: EmailSubjectEnum.CONFIRM_EMAIL });

    return account;
  }

  async confirmEmail({ otp, email }: ConfirmEmailDto): Promise<void> {
    const account = await this.userRepository.findOne({
      filter: {
        email,
        provider: ProviderEnum.SYSTEM,
        confirmEmail: { $exists: false },
      },
    });
    if (!account) {
      throw new NotFoundException('Failed to find User Account');
    }

    const hashOtp = await this.cacheService.get({
      key: UserEmailKey({
        email: email,
        subject: EmailSubjectEnum.CONFIRM_EMAIL,
      }),
    });

    if (!hashOtp || !(await compare(otp, hashOtp))) {
      throw new BadRequestException('Invaild OTP');
    }

    account.confirmEmail = new Date() as unknown as string;
    await account.save();
    await this.cacheService.del({
      key: await this.cacheService.keys({
        prefix: UserEmailKey({
          email: email,
          subject: EmailSubjectEnum.CONFIRM_EMAIL,
        }),
      }),
    });

    return;
  }
  async resendConfirmEmail({ email }: ResendConfirmEmailDto): Promise<void> {
    const account = await this.userRepository.findOne({
      filter: {
        email,
        provider: ProviderEnum.SYSTEM,
        confirmEmail: { $exists: false },
      },
    });
    if (!account) {
      throw new NotFoundException('Failed to find User Account');
    }

    await this.sendEmailOtp({ email, subject: EmailSubjectEnum.CONFIRM_EMAIL });

    return;
  }

  async requestForgotPasswordCode({
    email,
  }: ResendConfirmEmailDto): Promise<void> {
    const account = await this.userRepository.findOne({
      filter: {
        email,
        provider: ProviderEnum.SYSTEM,
        confirmEmail: { $exists: true },
      },
    });
    if (!account) {
      throw new NotFoundException('Failed to find User Account');
    }

    await this.sendEmailOtp({
      email,
      subject: EmailSubjectEnum.FORGET_PASSWORD,
    });

    return;
  }

  async verifyForgotPasswordCode({
    otp,
    email,
  }: ConfirmEmailDto): Promise<HUser> {
    const account = await this.userRepository.findOne({
      filter: {
        email,
        provider: ProviderEnum.SYSTEM,
        confirmEmail: { $exists: true },
      },
    });
    if (!account) {
      throw new NotFoundException('Failed to find User Account');
    }

    const hashOtp = await this.cacheService.get({
      key: UserEmailKey({
        email: email,
        subject: EmailSubjectEnum.FORGET_PASSWORD,
      }),
    });

    if (!hashOtp || !(await compare(otp, hashOtp))) {
      throw new BadRequestException('Invaild OTP');
    }

    return account;
  }

  async resetForgotPassword({ otp, email, password }: ResetForgotPasswordDto):Promise<void> {
    const account = await this.verifyForgotPasswordCode({ otp, email });
    account.password = await hash({
      plainText: password,
      approach: HashingApproachEnum.ARGON2,
    });
    account.changeCredentailsTime = new Date();
    await account.save();

    const result = await Promise.all([
      this.cacheService.keys({
        prefix: tokenServices.userBaseRevokeTokenKey({ userId: account._id }),
      }),
      this.cacheService.keys({
        prefix: UserEmailKey({
          email: email,
          subject: EmailSubjectEnum.FORGET_PASSWORD,
        }),
      }),
    ]);

    await this.cacheService.del({
      key: [...result[0], ...result[1]],
    });

    return;
  }


async login  ({ email, password ,FCM }:LogindDto, issuer:string ):Promise<ILoginResponse> {
  const account = await this.userRepository.findOne({
   
    filter: {
      email,
      provider: ProviderEnum.SYSTEM,
      confirmEmail: { $exists: true },
    },
  });
  if (!account) {
    throw new NotFoundException("not Exists");
  }

  const match = await compare(
    password,
    account.password,
    HashingApproachEnum.ARGON2,
  );
  console.log({ FE_PASSWRD: password, hash: account.password, match });

  if (!match) {
    throw new NotFoundException("not Exists");
  }


  await this.notificationService.sendNotifications({
    tokens:await this.notificationService.getFCMs({userId:account._id}),
    notification:{
      title:"Login Session",
      body:"New Login"
    }

   

  })

   if(FCM){
      await this.notificationService.addFCM({userId:account._id,FCM})
    }

  return await this.tokenServices.createLoginCredentails({ user: account, issuer });
};


async  verifyGoogleAccount(idToken:string): Promise<TokenPayload> {
  const ticket = await this.client.verifyIdToken({
    idToken,
    audience: WEB_CLIENT_IDS,
  });
  const payload = ticket.getPayload();
  if (!payload?.email_verified) {
    throw new BadRequestException("Email is not verified");
  }
  return payload;
}

// async loginWithGmail  (account, issuer) {
//   return await this.tokenServices.createLoginCredentails({ user: account, issuer });
// };

async signupWithGmail ({ idToken }:{ idToken :string}, issuer:string)  {
  console.log({ idToken });
  const { name, email, picture } = await this.verifyGoogleAccount(idToken);
  console.log({ name, email, picture });

  const existAccount = await this.userRepository.findOne({

    filter: {
      email:email as string,
    },
  });

  if (existAccount) {
    if (existAccount.provider != ProviderEnum.GOOGLE) {
      throw new ConflictException("Invaild Account Provider");
    }

    return {
      status: 200,
      data: await   this.tokenServices.createLoginCredentails({ user: existAccount, issuer }),
    };
  }
  const user = await this.userRepository.createOne({
   
    data: {
      username: name,
      email,
      confirmEmail: new Date(),
      provider: ProviderEnum.GOOGLE,
      image: picture,
    },
  });

  return { status: 201, data: await this.tokenServices.createLoginCredentails({ user, issuer }) };
};
}

export default new AuthenticationServices();
