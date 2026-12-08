"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentRepository = void 0;
const base_repository_1 = require("./base.repository");
const models_1 = require("../../DB/models");
class CommentRepository extends base_repository_1.DatabaseRepository {
    constructor() {
        super(models_1.CommentModel);
    }
}
exports.CommentRepository = CommentRepository;
