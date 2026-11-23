"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authrization = exports.authentication = exports.bearerAuth = void 0;
const enum_1 = require("../common/enum");
const token_service_1 = require("./../common/service/token.service");
const domain_exception_js_1 = require("../common/exceptions/domain.exception.js");
const bearerAuth = async ({ req, tokenType = enum_1.TokenTypeEnum.ACCESS, }) => {
    const [key, credentail] = (req.headers['authorization']?.split(' ') ||
        []);
    const { user, payload } = await token_service_1.tokenServices.decodeToken({
        authorization: credentail,
        tokenType,
    });
    req.user = user;
    req.payload = payload;
};
exports.bearerAuth = bearerAuth;
const authentication = (tokenType = enum_1.TokenTypeEnum.ACCESS) => {
    return async (req, res, next) => {
        const { authorization } = req.headers;
        if (!authorization) {
            throw new domain_exception_js_1.UnothorizeException('Unothorized Account');
        }
        const [key, credentail] = (authorization.split(' ') || []);
        console.log({ key, credentail });
        switch (key) {
            case 'Basic':
                const [email, password] = (Buffer.from(credentail, 'base64')
                    .toString()
                    .split(':'));
                req.user = await token_service_1.tokenServices.basicAuth({ email, password });
                break;
            case 'Bearer':
                await (0, exports.bearerAuth)({ req, tokenType });
                break;
            default:
                throw new Error('Invalid Authentication Schema', {
                    cause: { status: 400 },
                });
                break;
        }
        next();
    };
};
exports.authentication = authentication;
const authrization = (accessRole) => {
    return async (req, res, next) => {
        if (req.user.role < accessRole) {
            throw new domain_exception_js_1.ForbiddenException('Forbidden Account');
        }
        next();
    };
};
exports.authrization = authrization;
