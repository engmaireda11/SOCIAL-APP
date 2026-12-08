import { AnyKeys, CreateOptions, HydratedDocument, Model } from "mongoose";
import { IPost } from "../interface";
import { DatabaseRepository } from "./base.repository";
import { PostModel } from "../../DB/models";

export class PostRepository extends DatabaseRepository<IPost> {
  constructor() {
    super(PostModel);
  }
}
