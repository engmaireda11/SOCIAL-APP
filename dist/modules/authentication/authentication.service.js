"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthenticationServices = void 0;
const exceptions_1 = require("../../common/exceptions");
const repository_1 = require("../../common/repository");
const service_1 = require("../../common/service");
const security_1 = require("../../common/security");
const enum_1 = require("../../common/enum");
const send_email_1 = require("../../common/utils/email/send.email");
const otp_1 = require("../../common/utils/otp");
const email_event_1 = require("../../common/utils/email/email.event");
const service_2 = require("./../../common/service");
const google_auth_library_1 = require("google-auth-library");
const config_js_1 = require("../../config.js");
const notification_service_1 = require("./../../common/service/notification.service");
class AuthenticationServices {
    userRepository;
    cacheService;
    tokenServices;
    client;
    notificationService;
    constructor() {
        this.userRepository = new repository_1.UserRepository();
        this.cacheService = service_1.cacheService;
        this.tokenServices = service_2.tokenServices;
        this.notificationService = notification_service_1.notificationService;
        this.client = new google_auth_library_1.OAuth2Client();
    }
    async sendEmailOtp({ email, subject, expirsIn = 120, maxTrials = 15, blockInSeconds = 300, title, }) {
        const existsOTP_TTL = await this.cacheService.ttl({
            key: (0, send_email_1.UserEmailKey)({ email, subject }),
        });
        if (existsOTP_TTL > 0) {
            throw new exceptions_1.ConflictException(`Sorry we cannot create otp while exists one still valid please try agin later after ${existsOTP_TTL}s`);
        }
        const olddTrails = (await this.cacheService.get({
            key: (0, send_email_1.UserEmailTrailsKey)({ email, subject }),
        })) ?? 0;
        if (olddTrails >= maxTrials) {
            throw new exceptions_1.TwoManyRequstException('max otp trails has been reached');
        }
        const code = (0, otp_1.createOTP)();
        await this.cacheService.set({
            key: (0, send_email_1.UserEmailKey)({
                email,
                subject,
            }),
            value: await (0, security_1.hash)({
                plainText: code.toString(),
            }),
            ttl: expirsIn,
        });
        const currentTrails = await this.cacheService.incrBy({
            key: (0, send_email_1.UserEmailTrailsKey)({ email, subject }),
        });
        if (currentTrails === 3) {
            await this.cacheService.expire({
                key: (0, send_email_1.UserEmailTrailsKey)({ email, subject }),
                ttl: blockInSeconds,
            });
        }
        email_event_1.eventEmail.emit('sendEmail', {
            recipients: { to: email },
            subject,
            data: { code: code, title: title ?? subject },
        });
    }
    async signup({ email, password, username, phone, }) {
        const duplicatesAccount = await this.userRepository.findOne({
            filter: { email },
        });
        if (duplicatesAccount) {
            throw new exceptions_1.ConflictException('Email Exists');
        }
        const account = await this.userRepository.createOne({
            data: {
                email,
                password: await (0, security_1.hash)({
                    plainText: password,
                    approach: enum_1.HashingApproachEnum.ARGON2,
                }),
                username,
                phone: await (0, security_1.encryption)(phone),
            },
        });
        await this.sendEmailOtp({ email, subject: enum_1.EmailSubjectEnum.CONFIRM_EMAIL });
        return account;
    }
    async confirmEmail({ otp, email }) {
        const account = await this.userRepository.findOne({
            filter: {
                email,
                provider: enum_1.ProviderEnum.SYSTEM,
                confirmEmail: { $exists: false },
            },
        });
        if (!account) {
            throw new exceptions_1.NotFoundException('Failed to find User Account');
        }
        const hashOtp = await this.cacheService.get({
            key: (0, send_email_1.UserEmailKey)({
                email: email,
                subject: enum_1.EmailSubjectEnum.CONFIRM_EMAIL,
            }),
        });
        if (!hashOtp || !(await (0, security_1.compare)(otp, hashOtp))) {
            throw new exceptions_1.BadRequestException('Invaild OTP');
        }
        account.confirmEmail = new Date();
        await account.save();
        await this.cacheService.del({
            key: await this.cacheService.keys({
                prefix: (0, send_email_1.UserEmailKey)({
                    email: email,
                    subject: enum_1.EmailSubjectEnum.CONFIRM_EMAIL,
                }),
            }),
        });
        return;
    }
    async resendConfirmEmail({ email }) {
        const account = await this.userRepository.findOne({
            filter: {
                email,
                provider: enum_1.ProviderEnum.SYSTEM,
                confirmEmail: { $exists: false },
            },
        });
        if (!account) {
            throw new exceptions_1.NotFoundException('Failed to find User Account');
        }
        await this.sendEmailOtp({ email, subject: enum_1.EmailSubjectEnum.CONFIRM_EMAIL });
        return;
    }
    async requestForgotPasswordCode({ email, }) {
        const account = await this.userRepository.findOne({
            filter: {
                email,
                provider: enum_1.ProviderEnum.SYSTEM,
                confirmEmail: { $exists: true },
            },
        });
        if (!account) {
            throw new exceptions_1.NotFoundException('Failed to find User Account');
        }
        await this.sendEmailOtp({
            email,
            subject: enum_1.EmailSubjectEnum.FORGET_PASSWORD,
        });
        return;
    }
    async verifyForgotPasswordCode({ otp, email, }) {
        const account = await this.userRepository.findOne({
            filter: {
                email,
                provider: enum_1.ProviderEnum.SYSTEM,
                confirmEmail: { $exists: true },
            },
        });
        if (!account) {
            throw new exceptions_1.NotFoundException('Failed to find User Account');
        }
        const hashOtp = await this.cacheService.get({
            key: (0, send_email_1.UserEmailKey)({
                email: email,
                subject: enum_1.EmailSubjectEnum.FORGET_PASSWORD,
            }),
        });
        if (!hashOtp || !(await (0, security_1.compare)(otp, hashOtp))) {
            throw new exceptions_1.BadRequestException('Invaild OTP');
        }
        return account;
    }
    async resetForgotPassword({ otp, email, password }) {
        const account = await this.verifyForgotPasswordCode({ otp, email });
        account.password = await (0, security_1.hash)({
            plainText: password,
            approach: enum_1.HashingApproachEnum.ARGON2,
        });
        account.changeCredentailsTime = new Date();
        await account.save();
        const result = await Promise.all([
            this.cacheService.keys({
                prefix: service_2.tokenServices.userBaseRevokeTokenKey({ userId: account._id }),
            }),
            this.cacheService.keys({
                prefix: (0, send_email_1.UserEmailKey)({
                    email: email,
                    subject: enum_1.EmailSubjectEnum.FORGET_PASSWORD,
                }),
            }),
        ]);
        await this.cacheService.del({
            key: [...result[0], ...result[1]],
        });
        return;
    }
    async login({ email, password, FCM }, issuer) {
        const account = await this.userRepository.findOne({
            filter: {
                email,
                provider: enum_1.ProviderEnum.SYSTEM,
                confirmEmail: { $exists: true },
            },
        });
        if (!account) {
            throw new exceptions_1.NotFoundException("not Exists");
        }
        const match = await (0, security_1.compare)(password, account.password, enum_1.HashingApproachEnum.ARGON2);
        console.log({ FE_PASSWRD: password, hash: account.password, match });
        if (!match) {
            throw new exceptions_1.NotFoundException("not Exists");
        }
        await this.notificationService.sendNotifications({
            tokens: await this.notificationService.getFCMs({ userId: account._id }),
            notification: {
                title: "Login Session",
                body: "New Login"
            }
        });
        if (FCM) {
            await this.notificationService.addFCM({ userId: account._id, FCM });
        }
        return await this.tokenServices.createLoginCredentails({ user: account, issuer });
    }
    ;
    async verifyGoogleAccount(idToken) {
        const ticket = await this.client.verifyIdToken({
            idToken,
            audience: config_js_1.WEB_CLIENT_IDS,
        });
        const payload = ticket.getPayload();
        if (!payload?.email_verified) {
            throw new exceptions_1.BadRequestException("Email is not verified");
        }
        return payload;
    }
    async signupWithGmail({ idToken }, issuer) {
        console.log({ idToken });
        const { name, email, picture } = await this.verifyGoogleAccount(idToken);
        console.log({ name, email, picture });
        const existAccount = await this.userRepository.findOne({
            filter: {
                email: email,
            },
        });
        if (existAccount) {
            if (existAccount.provider != enum_1.ProviderEnum.GOOGLE) {
                throw new exceptions_1.ConflictException("Invaild Account Provider");
            }
            return {
                status: 200,
                data: await this.tokenServices.createLoginCredentails({ user: existAccount, issuer }),
            };
        }
        const user = await this.userRepository.createOne({
            data: {
                username: name,
                email,
                confirmEmail: new Date(),
                provider: enum_1.ProviderEnum.GOOGLE,
                image: picture,
            },
        });
        return { status: 201, data: await this.tokenServices.createLoginCredentails({ user, issuer }) };
    }
    ;
}
exports.AuthenticationServices = AuthenticationServices;
exports.default = new AuthenticationServices();
