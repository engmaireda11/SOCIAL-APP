"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LogoutEnum = exports.LangguageEnum = exports.TokenTypeEnum = void 0;
var TokenTypeEnum;
(function (TokenTypeEnum) {
    TokenTypeEnum[TokenTypeEnum["ACCESS"] = 0] = "ACCESS";
    TokenTypeEnum[TokenTypeEnum["REFRESS"] = 1] = "REFRESS";
})(TokenTypeEnum || (exports.TokenTypeEnum = TokenTypeEnum = {}));
var LangguageEnum;
(function (LangguageEnum) {
    LangguageEnum[LangguageEnum["AR"] = 0] = "AR";
    LangguageEnum[LangguageEnum["EN"] = 1] = "EN";
})(LangguageEnum || (exports.LangguageEnum = LangguageEnum = {}));
var LogoutEnum;
(function (LogoutEnum) {
    LogoutEnum[LogoutEnum["DEVICE"] = 0] = "DEVICE";
    LogoutEnum[LogoutEnum["ALL"] = 1] = "ALL";
})(LogoutEnum || (exports.LogoutEnum = LogoutEnum = {}));
