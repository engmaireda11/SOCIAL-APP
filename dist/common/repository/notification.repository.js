"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationRepository = void 0;
const base_repository_1 = require("./base.repository");
const models_1 = require("../../DB/models");
class NotificationRepository extends base_repository_1.DatabaseRepository {
    constructor() {
        super(models_1.NotificationModel);
    }
}
exports.NotificationRepository = NotificationRepository;
