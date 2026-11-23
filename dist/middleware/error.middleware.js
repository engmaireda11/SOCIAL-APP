"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.globleErrorHandeling = void 0;
const globleErrorHandeling = (error, req, res, next) => {
    return res.status(error?.status || 500).json({
        error_message: error.message || 'Server Error',
        error,
        stack: error.stack,
    });
};
exports.globleErrorHandeling = globleErrorHandeling;
