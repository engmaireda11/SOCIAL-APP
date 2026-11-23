"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.responseFormatter = void 0;
const responseFormatter = (handler) => {
    return async (req, res, next) => {
        const { data = undefined, extra = undefined, message = true, status = 200, } = (await handler(req, res, next)) || {};
        if (res.headersSent)
            return;
        return res.status(status).json({ message, status, data, extra });
    };
};
exports.responseFormatter = responseFormatter;
