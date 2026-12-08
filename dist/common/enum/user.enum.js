"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FriendRequestEnum = exports.AccountStatusEnum = exports.ProviderEnum = exports.RoleEnum = exports.GenderEnum = void 0;
var GenderEnum;
(function (GenderEnum) {
    GenderEnum[GenderEnum["MALE"] = 0] = "MALE";
    GenderEnum[GenderEnum["FEMALE"] = 1] = "FEMALE";
})(GenderEnum || (exports.GenderEnum = GenderEnum = {}));
;
var RoleEnum;
(function (RoleEnum) {
    RoleEnum[RoleEnum["USER"] = 0] = "USER";
    RoleEnum[RoleEnum["ADMIN"] = 1] = "ADMIN";
})(RoleEnum || (exports.RoleEnum = RoleEnum = {}));
;
var ProviderEnum;
(function (ProviderEnum) {
    ProviderEnum[ProviderEnum["SYSTEM"] = 0] = "SYSTEM";
    ProviderEnum[ProviderEnum["GOOGLE"] = 1] = "GOOGLE";
})(ProviderEnum || (exports.ProviderEnum = ProviderEnum = {}));
;
var AccountStatusEnum;
(function (AccountStatusEnum) {
    AccountStatusEnum[AccountStatusEnum["ACTIVE"] = 0] = "ACTIVE";
    AccountStatusEnum[AccountStatusEnum["ARCHIVED"] = 1] = "ARCHIVED";
})(AccountStatusEnum || (exports.AccountStatusEnum = AccountStatusEnum = {}));
var FriendRequestEnum;
(function (FriendRequestEnum) {
    FriendRequestEnum[FriendRequestEnum["PENDING"] = 0] = "PENDING";
    FriendRequestEnum[FriendRequestEnum["ACCEPTED"] = 1] = "ACCEPTED";
})(FriendRequestEnum || (exports.FriendRequestEnum = FriendRequestEnum = {}));
