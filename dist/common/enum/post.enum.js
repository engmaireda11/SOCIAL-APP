"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostPrivacyEnum = exports.EmojiEnum = void 0;
var EmojiEnum;
(function (EmojiEnum) {
    EmojiEnum[EmojiEnum["LIKE"] = 0] = "LIKE";
    EmojiEnum[EmojiEnum["LOVE"] = 1] = "LOVE";
    EmojiEnum[EmojiEnum["HAPPY"] = 2] = "HAPPY";
    EmojiEnum[EmojiEnum["SAD"] = 3] = "SAD";
})(EmojiEnum || (exports.EmojiEnum = EmojiEnum = {}));
var PostPrivacyEnum;
(function (PostPrivacyEnum) {
    PostPrivacyEnum[PostPrivacyEnum["PUBLIC"] = 0] = "PUBLIC";
    PostPrivacyEnum[PostPrivacyEnum["FRIENDS"] = 1] = "FRIENDS";
    PostPrivacyEnum[PostPrivacyEnum["ONLY_ME"] = 2] = "ONLY_ME";
})(PostPrivacyEnum || (exports.PostPrivacyEnum = PostPrivacyEnum = {}));
