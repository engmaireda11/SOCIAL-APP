"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.privacyService = exports.PrivacyService = void 0;
const repository_1 = require("../repository");
const enum_1 = require("../enum");
class PrivacyService {
    followRepository = new repository_1.FollowRepository();
    async isFollowing(viewerId, targetId) {
        const relation = await this.followRepository.findOne({
            filter: {
                follower: viewerId,
                following: targetId,
                status: enum_1.RequestStatusEnum.ACCEPTED,
            },
        });
        return !!relation;
    }
    async canView({ viewer, target }) {
        if (!target.isPrivate)
            return true;
        if (viewer._id.equals(target._id))
            return true;
        return await this.isFollowing(viewer._id, target._id);
    }
}
exports.PrivacyService = PrivacyService;
exports.privacyService = new PrivacyService();
