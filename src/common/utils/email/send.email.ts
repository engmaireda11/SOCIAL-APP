import nodemailer from "nodemailer";
import { APP_EMAIL, APP_PASSWORD, APPLICATION_NAME } from "../../../config.js";
import { BadRequestException } from "../../exceptions/domain.exception.js";
import { EmailSubjectEnum } from "../../enum/email.enum.js";



export const UserEmailKey =({email ,subject}:{email:string ,subject:EmailSubjectEnum}):string=>{
    return `User::${email}::${subject}::OTP`
}
export const UserEmailTrailsKey =({email ,subject}:{email:string ,subject:EmailSubjectEnum}):string=>{
    return `${UserEmailKey({email,subject})}::Trails`
}

// Create a transporter using SMTP
const transporter = nodemailer.createTransport({
 service:"gmail",
  auth: {
    user: APP_EMAIL,
    pass: APP_PASSWORD,
  },
});


export const sendEmail = async ({
    to,
    cc,
    bcc, // list of recipients
    subject, // subject line
    text, // plain text body
    html, // HTML body
    attachments
}:{ to?:string[]
    cc?:string[]
    bcc?:string []// list of recipients
    subject:EmailSubjectEnum // subject line
    text?:string // plain text body
    html?:string // HTML body
    attachments?:any[]})=>{
    try {

        if(!to?.length && !cc?.length &&!bcc?.length){
            throw new BadRequestException("Missing Email Recipients")
        }
        if(!text?.length && !html?.length &&!attachments?.length){
            throw new BadRequestException("Missing Email Content")
        }
  const info = await transporter.sendMail({
    from: `"${APPLICATION_NAME}" ${APP_EMAIL}`, // sender address
    to,
    cc,
    bcc, // list of recipients
    subject, // subject line
    text, // plain text body
    html, // HTML body
    attachments
  });

  console.log("Message sent: %s", info.messageId);
  // Preview URL is only available when using an Ethereal test account
  console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
} catch (err) {
  console.error("Error while sending mail:", err);
}
}