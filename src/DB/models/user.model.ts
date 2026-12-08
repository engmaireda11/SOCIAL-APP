import mongoose, { HydratedDocument } from 'mongoose';
import {
  AccountStatusEnum,
  GenderEnum,
  ProviderEnum,
  RoleEnum,
} from '../../common/enum/index.js';
import { IUser } from '../../common/interface';

const userSchema = new mongoose.Schema<IUser>(
  {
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
      require: function (): boolean {
        return this.provider == ProviderEnum.SYSTEM;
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
      enum: GenderEnum,
      default: GenderEnum.MALE,
    },
    role: {
      type: Number,
      enum: RoleEnum,
      default: RoleEnum.USER,
    },
    provider: {
      type: Number,
      enum: ProviderEnum,
      default: ProviderEnum.SYSTEM,
    },
    changeStatusAt: Date,
    status: {
      type: Number,
      enum: AccountStatusEnum,
      default: AccountStatusEnum.ACTIVE,
    },
       isPrivate: {
      type: Boolean,
      default: false,
    },
    friends: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    strict: true,
    strictQuery: true,
    autoIndex: true,
  },
);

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
    this.setQuery({ ...query, status: { $ne: AccountStatusEnum.ARCHIVED } });
  }
});
userSchema.pre(['updateOne', 'updateMany', 'findOneAndUpdate'], function () {
  const query = this.getFilter();
  const update = this.getUpdate() as HUser;

  if (update?.status === AccountStatusEnum.ACTIVE) {
    this.setQuery({ ...query, status: { $eq: AccountStatusEnum.ARCHIVED } });
  } else if (update?.status === AccountStatusEnum.ARCHIVED) {
    this.setQuery({ ...query, status: { $eq: AccountStatusEnum.ACTIVE } });
  }
  if (!update?.status && query.paranoid !== false) {
    this.setQuery({ ...query, status: { $ne: AccountStatusEnum.ARCHIVED } });
  }

  this.setUpdate({
    ...this.getUpdate(),
    ...(update?.status ? { changeStatusAt: new Date() } : {}),
  });
});
userSchema.pre(['deleteOne', 'deleteMany', 'findOneAndDelete'], function () {
  const query = this.getFilter();

  if (!query?.force) {
    this.setQuery({ ...query, status: { $eq: AccountStatusEnum.ARCHIVED } });
  }
});

export const UserModel =
  mongoose.models.User || mongoose.model<IUser>('User', userSchema);
export type HUser = HydratedDocument<IUser>;
