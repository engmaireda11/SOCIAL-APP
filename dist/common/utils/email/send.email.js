"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmail = exports.UserEmailTrailsKey = exports.UserEmailKey = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const config_js_1 = require("../../../config.js");
const domain_exception_js_1 = require("../../exceptions/domain.exception.js");
const UserEmailKey = ({ email, subject }) => {
    return `User::${email}::${subject}::OTP`;
};
exports.UserEmailKey = UserEmailKey;
const UserEmailTrailsKey = ({ email, subject }) => {
    return `${(0, exports.UserEmailKey)({ email, subject })}::Trails`;
};
exports.UserEmailTrailsKey = UserEmailTrailsKey;
const transporter = nodemailer_1.default.createTransport({
    service: "gmail",
    auth: {
        user: config_js_1.APP_EMAIL,
        pass: config_js_1.APP_PASSWORD,
    },
});
const sendEmail = async ({ to, cc, bcc, subject, text, html, attachments }) => {
    try {
        if (!to?.length && !cc?.length && !bcc?.length) {
            throw new domain_exception_js_1.BadRequestException("Missing Email Recipients");
        }
        if (!text?.length && !html?.length && !attachments?.length) {
            throw new domain_exception_js_1.BadRequestException("Missing Email Content");
        }
        const info = await transporter.sendMail({
            from: `"${config_js_1.APPLICATION_NAME}" ${config_js_1.APP_EMAIL}`,
            to,
            cc,
            bcc,
            subject,
            text,
            html,
            attachments
        });
        console.log("Message sent: %s", info.messageId);
        console.log("Preview URL: %s", nodemailer_1.default.getTestMessageUrl(info));
    }
    catch (err) {
        console.error("Error while sending mail:", err);
    }
};
exports.sendEmail = sendEmail;
