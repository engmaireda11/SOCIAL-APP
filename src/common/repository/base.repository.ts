import mongoose, {
  AnyKeys,
  CreateOptions,
  DeleteResult,
  FlattenMaps,
  HydratedDocument,
  Model,
  MongooseUpdateQueryOptions,
  PopulateOption,
  PopulateOptions,
  ProjectionType,
  QueryFilter,
  QueryOptions,
  UpdateQuery,
  UpdateWriteOpResult,
} from "mongoose";
import { IPaginate } from "../interface/paginate.interface.js";

export abstract class DatabaseRepository<TRawDocType> {
  constructor(protected model: Model<TRawDocType>) {}
  //CREATE
  async create({
    data,
  }: {
    data: AnyKeys<TRawDocType>;
  }): Promise<HydratedDocument<TRawDocType>>;

  async create({
    data,
    options,
  }: {
    data: AnyKeys<TRawDocType>[];
    options?: CreateOptions;
  }): Promise<HydratedDocument<TRawDocType>[]>;

  async create({
    data,
    options,
  }: {
    data: AnyKeys<TRawDocType> | AnyKeys<TRawDocType>[];
    options?: CreateOptions;
  }): Promise<HydratedDocument<TRawDocType> | HydratedDocument<TRawDocType>[]> {
    return await this.model.create(data as any, options);
  }

  async createOne({
    data,
    options = {},
  }: {
    data: AnyKeys<TRawDocType>;
    options?: CreateOptions;
  }): Promise<HydratedDocument<TRawDocType>> {
    const [doc] = await this.create({ data: [data], options });
    return doc as HydratedDocument<TRawDocType>;
  }

  //FINDERS

  async findOne({
    filter,
    projection,
    options,
  }: {
    filter: QueryFilter<TRawDocType>;
    projection?: ProjectionType<TRawDocType> | null | undefined;
    options?: (QueryOptions<TRawDocType> & { lean: false }) | undefined | null;
  }): Promise<HydratedDocument<TRawDocType> | null | undefined>;
  async findOne({
    filter,
    projection,
    options,
  }: {
    filter: QueryFilter<TRawDocType>;
    projection?: ProjectionType<TRawDocType> | null | undefined;
    options?: (QueryOptions<TRawDocType> & { lean: true }) | undefined | null;
  }): Promise<FlattenMaps<TRawDocType> | null | undefined>;

  async findOne({
    filter,
    projection,
    options,
  }: {
    filter: QueryFilter<TRawDocType>;
    projection?: ProjectionType<TRawDocType> | null | undefined;
    options?:
      | (QueryOptions<TRawDocType> & { lean?: boolean })
      | undefined
      | null;
  }): Promise<
    HydratedDocument<TRawDocType> | FlattenMaps<TRawDocType> | null | undefined
  > {
    const doc = this.model.findOne(filter, projection);
    if (options?.populate) {
      doc.populate(options.populate as PopulateOptions[]);
    }
    if (options?.lean) {
      doc.lean(options.lean);
    }
    return await doc.exec();
  }

  async findById({
    id,
    projection,
    options,
  }: {
    id: mongoose.Types.ObjectId;
    projection?: ProjectionType<TRawDocType> | null | undefined;
    options?: (QueryOptions<TRawDocType> & { lean: false }) | undefined | null;
  }): Promise<HydratedDocument<TRawDocType> | null | undefined>;
  async findById({
    id,
    projection,
    options,
  }: {
    id: mongoose.Types.ObjectId;
    projection?: ProjectionType<TRawDocType> | null | undefined;
    options?: (QueryOptions<TRawDocType> & { lean: true }) | undefined | null;
  }): Promise<FlattenMaps<TRawDocType> | null | undefined>;

  async findById({
    id,
    projection,
    options,
  }: {
    id: mongoose.Types.ObjectId;
    projection?: ProjectionType<TRawDocType> | null | undefined;
    options?:
      | (QueryOptions<TRawDocType> & { lean?: boolean })
      | undefined
      | null;
  }): Promise<
    HydratedDocument<TRawDocType> | FlattenMaps<TRawDocType> | null | undefined
  > {
    const doc = this.model.findById(id, projection);
    if (options?.populate) {
      doc.populate(options.populate as PopulateOptions[]);
    }
    if (options?.lean) {
      doc.lean(options.lean);
    }
    return await doc.exec();
  }

  //FIND

  async find({
    filter,
    projection,
    options = {},
  }: {
    filter?: QueryFilter<TRawDocType>;
    projection?: ProjectionType<TRawDocType> | null | undefined;
    options?: QueryOptions<TRawDocType>;
  }): Promise<HydratedDocument<TRawDocType>[]> {
    const doc = this.model.find(filter ?? {}, projection);
    if (options.populate) {
      doc.populate(options.populate as PopulateOptions[]);
    }
    if (options.select) {
      doc.select(options.select);
    }
    if (options.sort) {
      doc.sort(options.sort);
    }
    if (options.skip) {
      doc.skip(options.skip);
    }
    if (options.limit) {
      doc.limit(options.limit);
    }
    if (options.lean) {
      doc.lean();
    }

    return await doc.exec();
  }

  async countDocuments({
    filter = {},
  }: {
    filter?: QueryFilter<TRawDocType>;
  }): Promise<number> {
    return await this.model.countDocuments(filter);
  }

  async paginate({
    filter = {},
    options = {},
    page = 1,
    limit = 5,
  }: {
    filter: QueryFilter<TRawDocType>;
    projection?: ProjectionType<TRawDocType> | null | undefined;
    options?:
      | (QueryOptions<TRawDocType> & { lean?: boolean })
      | undefined
      | null;
    page: number;
    limit: number;
  }): Promise<IPaginate<HydratedDocument<TRawDocType>>> {
    const skip = (page - 1) * limit;
    const count = await this.countDocuments({ filter });
    const pages = Math.ceil(count / limit);

    const docs = await this.find({
      filter,
      options: {
        ...options,
        skip,
        limit,
      },
    });

    return { currentPage: page, count, pages, limit, docs };
  }

  //UPDATE
  async updateOne({
    filter = {},
    update,
    options,
  }: {
    filter: QueryFilter<TRawDocType>;
    update: UpdateQuery<TRawDocType>;
    options?: MongooseUpdateQueryOptions<TRawDocType>;
  }): Promise<UpdateWriteOpResult> {
    return await this.model.updateOne(filter, update, options);
  }
  async updateMany({
    filter = {},
    update,
    options,
  }: {
    filter: QueryFilter<TRawDocType>;
    update: UpdateQuery<TRawDocType>;
    options: MongooseUpdateQueryOptions<TRawDocType>;
  }): Promise<UpdateWriteOpResult> {
    return await this.model.updateMany(filter, update, options);
  }
  async findOneAndUpdate({
    filter = {},
    update,
    options,
  }: {
    filter: QueryFilter<TRawDocType>;
    update: UpdateQuery<TRawDocType>;
    options?: QueryOptions<TRawDocType> | null;
  }): Promise<HydratedDocument<TRawDocType> | null> {
    if (Array.isArray(update)) {
      update.push({ $set: { __v: { $add: ["$__v", 1] } } });
      return await this.model.findOneAndUpdate(filter, update, {
        returnDocument: "after",
        ...options,
        updatePipeline: true,
      });
    }
    return await this.model.findOneAndUpdate(filter, {...update,$inc:{"__v":1}}, {
      returnDocument: "after",
      ...options,

    });
  }
  async findByIdAndUpdate({
    id,
    update,
    options,
  }: {
    id: mongoose.Types.ObjectId;
    update: UpdateQuery<TRawDocType>;
    options?: QueryOptions<TRawDocType> | null;
  }): Promise<HydratedDocument<TRawDocType> | null> {
    return await this.model.findByIdAndUpdate(id, update, {
      returnDocument: "after",
      ...options,
    });
  }

  //DELETE

  async deleteOne({
    filter = {},
  }: {
    filter: QueryFilter<TRawDocType>;
  }): Promise<DeleteResult> {
    return await this.model.deleteOne(filter);
  }
  async deleteMany({
    filter = {},
  }: {
    filter: QueryFilter<TRawDocType>;
  }): Promise<DeleteResult> {
    return await this.model.deleteMany(filter);
  }
  async findOneAndDelet({
    filter = {},
  }: {
    filter: QueryFilter<TRawDocType>;
  }): Promise<HydratedDocument<TRawDocType> | null> {
    return await this.model.findOneAndDelete(filter);
  }
  async findByIdAndDelete({
    id,
  }: {
    id: mongoose.Types.ObjectId;
  }): Promise<HydratedDocument<TRawDocType> | null> {
    return await this.model.findByIdAndDelete(id);
  }
}
