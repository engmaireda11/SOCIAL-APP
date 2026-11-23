"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.tokenServices = exports.TokenService = void 0;
const user_repository_1 = require("../repository/user.repository");
const cache_service_1 = require("./cache.service");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_js_1 = require("../../config.js");
const enum_1 = require("../enum");
const enum_2 = require("../enum");
const domain_exception_1 = require("../exceptions/domain.exception");
const objectId_1 = require("../utils/objectId");
const node_crypto_1 = require("node:crypto");
const hash_security_1 = require("../security/hash.security");
const enum_3 = require("../enum");
class TokenService {
    userRepository;
    cacheService;
    constructor() {
        this.userRepository = new user_repository_1.UserRepository();
        this.cacheService = cache_service_1.cacheService;
    }
    userBaseKey({ userId }) {
        return `User::${userId.toString()}`;
    }
    userBaseRevokeTokenKey({ userId }) {
        return `${this.userBaseKey({ userId })}::Revoke_Token`;
    }
    userRevokeTokenKey({ userId, jti, }) {
        return `${this.userBaseRevokeTokenKey({ userId })}::${jti}`;
    }
    async createToken({ payload, options, secret = config_js_1.ACCESS_USER_TOKEN_SIGNATURE, }) {
        return jsonwebtoken_1.default.sign(payload, secret, options);
    }
    async verifyToken({ token, secret = config_js_1.ACCESS_USER_TOKEN_SIGNATURE, }) {
        return jsonwebtoken_1.default.verify(token, secret);
    }
    async getTokenSignature({ role = enum_1.RoleEnum.USER, }) {
        let signatures;
        switch (role) {
            case enum_1.RoleEnum.USER:
                signatures = {
                    accessSignature: config_js_1.ACCESS_USER_TOKEN_SIGNATURE,
                    refreshSignature: config_js_1.REFRESH_USER_TOKEN_SIGNATURE,
                };
                break;
            case enum_1.RoleEnum.ADMIN:
                signatures = {
                    accessSignature: config_js_1.ACCESS_ADMIN_TOKEN_SIGNATURE,
                    refreshSignature: config_js_1.REFRESH_ADMIN_TOKEN_SIGNATURE,
                };
                break;
        }
        return signatures;
    }
    async getSignature({ tokenType = enum_2.TokenTypeEnum.ACCESS, role = enum_1.RoleEnum.USER, }) {
        const signaturs = await this.getTokenSignature({ role });
        return tokenType == enum_2.TokenTypeEnum.ACCESS
            ? signaturs.accessSignature
            : signaturs.refreshSignature;
    }
    async decodeToken({ authorization, tokenType = enum_2.TokenTypeEnum.ACCESS, }) {
        const decoded = jsonwebtoken_1.default.decode(authorization);
        if (!decoded.aud?.length) {
            throw new domain_exception_1.BadRequestException('Missing Token Payload');
        }
        const payload = await this.verifyToken({
            token: authorization,
            secret: await this.getSignature({ tokenType, role: decoded.aud[0] }),
        });
        if (!payload?.sub) {
            throw new domain_exception_1.BadRequestException('Missing Token Payload');
        }
        if (await this.cacheService.exist({
            key: this.userRevokeTokenKey({ userId: payload.sub, jti: payload.jti }),
        })) {
            throw new domain_exception_1.UnothorizeException('Expired login Credentails');
        }
        const user = await this.userRepository.findById({ id: (0, objectId_1.toObjectId)(payload.sub) });
        if (!user) {
            throw new domain_exception_1.NotFoundException('Invaild user Id');
        }
        if ((user.changeCredentailsTime ? new Date(user.changeCredentailsTime).getTime() : 0) > payload.iat * 1000) {
            throw new domain_exception_1.UnothorizeException('Expired login Credentails');
        }
        return { user, payload };
    }
    async createLoginCredentails({ user, issuer, }) {
        const { accessSignature, refreshSignature } = await this.getTokenSignature({
            role: user.role,
        });
        const jwtid = (0, node_crypto_1.randomUUID)();
        const accessToken = await this.createToken({
            payload: {},
            secret: accessSignature,
            options: {
                subject: user.id,
                issuer,
                audience: [user.role],
                expiresIn: config_js_1.ACCESS_TOKEN_EXPIRES_IN,
                jwtid
            },
        });
        const refreshToken = await this.createToken({
            payload: {},
            options: {
                subject: user.id,
                issuer,
                audience: [user.role],
                expiresIn: config_js_1.REFRESH_TOKEN_EXPIRES_IN,
                jwtid
            },
            secret: refreshSignature,
        });
        console.log({ accessSignature, refreshSignature });
        return { accessToken, refreshToken };
    }
    ;
    async createRevokeToken({ payload }) {
        const consumedTime = (Math.ceil(Date.now() / 1000) - payload.iat);
        const refreshExpiresIn = payload.iat + config_js_1.REFRESH_TOKEN_EXPIRES_IN;
        const ttl = refreshExpiresIn - consumedTime;
        await this.cacheService.set({
            key: this.userRevokeTokenKey({ userId: payload.sub, jti: payload.jti }),
            value: payload.jti,
            ttl,
        });
        return;
    }
    async basicAuth({ email, password }) {
        const user = await this.userRepository.findOne({
            filter: { email },
        });
        if (!user) {
            throw new domain_exception_1.NotFoundException("not Exists");
        }
        const match = await (0, hash_security_1.compare)(password, user.password, enum_3.HashingApproachEnum.ARGON2);
        if (!match) {
            throw new domain_exception_1.NotFoundException("not Exists");
        }
        return user;
    }
    ;
}
exports.TokenService = TokenService;
exports.tokenServices = new TokenService();
