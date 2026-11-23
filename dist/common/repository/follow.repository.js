"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FollowRepository = void 0;
const base_repository_1 = require("./base.repository");
const follow_model_js_1 = require("../../DB/models/follow.model.js");
class FollowRepository extends base_repository_1.DatabaseRepository {
    constructor() {
        super(follow_model_js_1.FollowModel);
    }
    async aggregate(pipeline) {
        return await this.model.aggregate(pipeline);
    }
}
exports.FollowRepository = FollowRepository;
