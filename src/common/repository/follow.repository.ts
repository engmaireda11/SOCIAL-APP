import { PipelineStage } from 'mongoose';
import { IFollow } from '../interface';
import { DatabaseRepository } from './base.repository';
import { FollowModel } from '../../DB/models/follow.model.js';

export class FollowRepository extends DatabaseRepository<IFollow> {
  constructor() {
    super(FollowModel);
  }

  async aggregate<T = any>(pipeline: PipelineStage[]): Promise<T[]> {
    return await this.model.aggregate<T>(pipeline);
  }
}