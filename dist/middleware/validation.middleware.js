"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validation = void 0;
const enum_1 = require("../common/enum");
const exceptions_1 = require("../common/exceptions");
const validation = (schema) => {
    return (req, res, next) => {
        const lang = Number(req.headers['accept-language'] ?? enum_1.LangguageEnum.EN);
        console.log({ lang });
        const validationResult = schema(lang).safeParse({
            body: req.body,
            query: req.query,
            params: req.params,
            files: req.files,
            file: req.file
        });
        if (!validationResult.success) {
            console.log({ issues: validationResult.error.issues });
            throw new exceptions_1.BadRequestException('Validation Error', validationResult.error.issues);
        }
        req.validate = validationResult;
        next();
    };
};
exports.validation = validation;
