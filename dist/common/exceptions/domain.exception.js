"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConflictException = exports.ForbiddenException = exports.TwoManyRequstException = exports.UnothorizeException = exports.NotFoundException = exports.BadRequestException = void 0;
const application_exception_js_1 = require("./application.exception.js");
class BadRequestException extends application_exception_js_1.ApplicationException {
    constructor(message = "Bad Request", cause) {
        super(message, 400, cause);
    }
}
exports.BadRequestException = BadRequestException;
class NotFoundException extends application_exception_js_1.ApplicationException {
    constructor(message = "Not Found", cause) {
        super(message, 404, cause);
    }
}
exports.NotFoundException = NotFoundException;
class UnothorizeException extends application_exception_js_1.ApplicationException {
    constructor(message = "Unautherization", cause) {
        super(message, 401, cause);
    }
}
exports.UnothorizeException = UnothorizeException;
class TwoManyRequstException extends application_exception_js_1.ApplicationException {
    constructor(message = "Two Many Requst", cause) {
        super(message, 429, cause);
    }
}
exports.TwoManyRequstException = TwoManyRequstException;
class ForbiddenException extends application_exception_js_1.ApplicationException {
    constructor(message = "Forbidden", cause) {
        super(message, 403, cause);
    }
}
exports.ForbiddenException = ForbiddenException;
class ConflictException extends application_exception_js_1.ApplicationException {
    constructor(message = "Conflict", cause) {
        super(message, 409, cause);
    }
}
exports.ConflictException = ConflictException;
