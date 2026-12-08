import { Schema } from "mongoose";

export const softDeletePlugin = (schema: Schema<any>) => {
  schema.add({ deletedAt: { type: Date, default: null } });
  schema.index({ deletedAt: 1 });

  const excludeDeleted = function (this: any) {
    const { paranoid, ...filter } = this.getFilter();
    this.setQuery(paranoid === false ? filter : { ...filter, deletedAt: null });
  };

  schema.pre(
    ["find", "findOne", "countDocuments", "updateOne", "updateMany", "findOneAndUpdate"],
    excludeDeleted,
  );

  schema.pre("aggregate", function () {
    if ((this as any).options?.paranoid === false) return;
    this.pipeline().unshift({ $match: { deletedAt: null } });
  });
};