"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FriendRequestRepository = void 0;
const base_repository_1 = require("./base.repository");
const models_1 = require("../../DB/models");
class FriendRequestRepository extends base_repository_1.DatabaseRepository {
    constructor() {
        super(models_1.FriendRequestModel);
    }
}
exports.FriendRequestRepository = FriendRequestRepository;
