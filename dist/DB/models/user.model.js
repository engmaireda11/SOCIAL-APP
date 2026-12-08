"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const index_js_1 = require("../../common/enum/index.js");
const userSchema = new mongoose_1.default.Schema({
    firstname: {
        type: String,
        minLength: 2,
        maxLength: 25,
        require: true,
    },
    lastname: {
        type: String,
        minLength: 2,
        maxLength: 25,
        require: true,
    },
    email: {
        type: String,
        unique: true,
        require: true,
    },
    password: {
        type: String,
        require: function () {
            return this.provider == index_js_1.ProviderEnum.SYSTEM;
        },
    },
    phone: String,
    DOB: Date,
    confirmEmail: Date,
    coverImage: [String],
    image: String,
    changeCredentailsTime: Date,
    gender: {
        type: Number,
        enum: index_js_1.GenderEnum,
        default: index_js_1.GenderEnum.MALE,
    },
    role: {
        type: Number,
        enum: index_js_1.RoleEnum,
        default: index_js_1.RoleEnum.USER,
    },
    provider: {
        type: Number,
        enum: index_js_1.ProviderEnum,
        default: index_js_1.ProviderEnum.SYSTEM,
    },
    changeStatusAt: Date,
    status: {
        type: Number,
        enum: index_js_1.AccountStatusEnum,
        default: index_js_1.AccountStatusEnum.ACTIVE,
    },
    isPrivate: {
        type: Boolean,
        default: false,
    },
    friends: [
        {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: 'User',
        },
    ],
}, {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    strict: true,
    strictQuery: true,
    autoIndex: true,
});
userSchema
    .virtual('username')
    .set(function (value) {
    const [firstname, lastname] = value?.split(' ') || [];
    this.set({ firstname, lastname });
})
    .get(function () {
    return `${this.firstname} ${this.lastname}`;
});
userSchema.pre(['find', 'findOne', 'countDocuments'], function () {
    const query = this.getFilter();
    if (query.paranoid !== false) {
        this.setQuery({ ...query, status: { $ne: index_js_1.AccountStatusEnum.ARCHIVED } });
    }
});
userSchema.pre(['updateOne', 'updateMany', 'findOneAndUpdate'], function () {
    const query = this.getFilter();
    const update = this.getUpdate();
    if (update?.status === index_js_1.AccountStatusEnum.ACTIVE) {
        this.setQuery({ ...query, status: { $eq: index_js_1.AccountStatusEnum.ARCHIVED } });
    }
    else if (update?.status === index_js_1.AccountStatusEnum.ARCHIVED) {
        this.setQuery({ ...query, status: { $eq: index_js_1.AccountStatusEnum.ACTIVE } });
    }
    if (!update?.status && query.paranoid !== false) {
        this.setQuery({ ...query, status: { $ne: index_js_1.AccountStatusEnum.ARCHIVED } });
    }
    this.setUpdate({
        ...this.getUpdate(),
        ...(update?.status ? { changeStatusAt: new Date() } : {}),
    });
});
userSchema.pre(['deleteOne', 'deleteMany', 'findOneAndDelete'], function () {
    const query = this.getFilter();
    if (!query?.force) {
        this.setQuery({ ...query, status: { $eq: index_js_1.AccountStatusEnum.ARCHIVED } });
    }
});
exports.UserModel = mongoose_1.default.models.User || mongoose_1.default.model('User', userSchema);
