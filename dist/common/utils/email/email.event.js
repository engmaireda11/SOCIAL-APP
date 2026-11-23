"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eventEmail = void 0;
const node_events_1 = require("node:events");
const send_email_1 = require("./send.email");
const email_templet_1 = require("./email.templet");
const enum_1 = require("../../enum");
exports.eventEmail = new node_events_1.EventEmitter();
exports.eventEmail.on('sendEmail', async ({ recipients, subject = enum_1.EmailSubjectEnum.CONFIRM_EMAIL, data, }) => {
    try {
        await (0, send_email_1.sendEmail)({
            ...recipients,
            subject,
            html: (0, email_templet_1.verifyEmailTemplet)({
                code: data.code,
                subject,
                title: data?.title ?? subject,
            }),
        });
    }
    catch (error) {
        console.log(error);
    }
});
