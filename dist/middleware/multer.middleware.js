"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadMiddleware = void 0;
const domain_exception_js_1 = require("../common/exceptions/domain.exception.js");
const index_js_1 = require("../common/utils/index.js");
const uploadMiddleware = ({ isRequird = true, multerMiddleware, customPath = 'general', validation = [], }) => {
    return async (req, res, next) => {
        multerMiddleware(req, res, async (error) => {
            if (error) {
                return next(new Error(error.message, {
                    cause: { status: 400 },
                }));
            }
            try {
                if (isRequird &&
                    !req.file &&
                    !(Array.isArray(req.files) && req.files.length) &&
                    !(typeof req.files == 'object' && Object.keys(req.files)?.length)) {
                    next(new domain_exception_js_1.BadRequestException('File Is Required'));
                    return;
                }
                await (0, index_js_1.processMulterUpload)({ customPath, validation, req, isRequired: isRequird });
                next();
            }
            catch (error) {
                next(new Error(error.message, { cause: { status: 400 } }));
            }
        });
    };
};
exports.uploadMiddleware = uploadMiddleware;
