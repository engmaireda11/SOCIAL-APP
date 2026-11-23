import { EventEmitter } from 'node:events';
import { sendEmail } from './send.email';
import { verifyEmailTemplet } from './email.templet';
import { EmailSubjectEnum } from '../../enum';

export const eventEmail = new EventEmitter();

eventEmail.on(
  'sendEmail',
  async ({
    recipients,
    subject = EmailSubjectEnum.CONFIRM_EMAIL,
    data,
  }: {
    recipients: { to?: string[]; cc?: string[]; bcc?: string[] };
    subject: EmailSubjectEnum;
    data: any;
  }) => {
    try {
      await sendEmail({
        ...recipients,
        subject,
        html: verifyEmailTemplet({
          code: data.code,
          subject,
          title: data?.title ?? subject,
        }),
      });
    } catch (error) {
      console.log(error);
    }
  },
);
