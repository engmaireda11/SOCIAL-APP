import { AnyKeys, CreateOptions, HydratedDocument, Model } from 'mongoose';
import { IFriendRequest } from '../interface';
import { DatabaseRepository } from './base.repository';
import {  FriendRequestModel } from '../../DB/models';

export  class FriendRequestRepository extends DatabaseRepository<IFriendRequest> {
  constructor() {
    super(FriendRequestModel)
  }

 
}
