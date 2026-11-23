"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.compare = exports.hash = void 0;
const config_js_1 = require("../../config.js");
const bcrypt_1 = __importDefault(require("bcrypt"));
const index_js_1 = require("../enum/index.js");
const argon2_1 = __importDefault(require("argon2"));
const hash = async ({ plainText, salt_round = config_js_1.SALT, minor = "b", approach = index_js_1.HashingApproachEnum.BCRYPT, }) => {
    let cipherText = undefined;
    switch (approach) {
        case index_js_1.HashingApproachEnum.BCRYPT:
            const saltSignature = await bcrypt_1.default.genSalt(salt_round, minor);
            cipherText = await bcrypt_1.default.hash(plainText, saltSignature);
            break;
        case index_js_1.HashingApproachEnum.ARGON2:
            cipherText = await argon2_1.default.hash(plainText);
            break;
    }
    return cipherText;
};
exports.hash = hash;
const compare = async (plainText, cipherText, approach = index_js_1.HashingApproachEnum.BCRYPT) => {
    let match = false;
    switch (approach) {
        case index_js_1.HashingApproachEnum.BCRYPT:
            match = await bcrypt_1.default.compare(plainText, cipherText);
            break;
        case index_js_1.HashingApproachEnum.ARGON2:
            match = await argon2_1.default.verify(cipherText, plainText);
            break;
        default:
            break;
    }
    return match;
};
exports.compare = compare;
