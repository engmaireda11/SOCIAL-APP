import { INotification } from "../interface";
import { DatabaseRepository } from "./base.repository";
import { NotificationModel } from "../../DB/models";

export class NotificationRepository extends DatabaseRepository<INotification> {
  constructor() {
    super(NotificationModel);
  }
}