"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.softDeletePlugin = void 0;
const softDeletePlugin = (schema) => {
    schema.add({ deletedAt: { type: Date, default: null } });
    schema.index({ deletedAt: 1 });
    const excludeDeleted = function () {
        const { paranoid, ...filter } = this.getFilter();
        this.setQuery(paranoid === false ? filter : { ...filter, deletedAt: null });
    };
    schema.pre(["find", "findOne", "countDocuments", "updateOne", "updateMany", "findOneAndUpdate"], excludeDeleted);
    schema.pre("aggregate", function () {
        if (this.options?.paranoid === false)
            return;
        this.pipeline().unshift({ $match: { deletedAt: null } });
    });
};
exports.softDeletePlugin = softDeletePlugin;
