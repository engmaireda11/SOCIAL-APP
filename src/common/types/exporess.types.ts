import "express-serve-static-core";
import { HUser } from "../../DB/models/user.model";
import { JwtPayloadType } from "../service/token.service";

declare module "express-serve-static-core" {
  interface Request {
    validate: any;
    user:HUser
    payload:JwtPayloadType
  }
}