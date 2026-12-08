import { AnyKeys, CreateOptions, HydratedDocument, Model } from "mongoose";
import { IComment } from "../interface";
import { DatabaseRepository } from "./base.repository";
import { CommentModel } from "../../DB/models";

export class CommentRepository extends DatabaseRepository<IComment> {
  constructor() {
    super(CommentModel);
  }
}
