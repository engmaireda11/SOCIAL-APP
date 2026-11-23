import  {z} from "zod"
import { confirmEmail, signup, resendConfirmEmail, resetForgotPassword, login } from './../authentication.validation';

// export interface ISignupDto {
//     username:string;
//     password:string;
//     confirmPassword:string;
//     email:string;
//     phone:string
// }

export type SignupDto = z.infer<ReturnType < typeof signup>>
export type ConfirmEmailDto = z.infer<ReturnType < typeof confirmEmail>>['body']
export type ResendConfirmEmailDto = z.infer<ReturnType < typeof resendConfirmEmail>>['body']
export type ResetForgotPasswordDto = z.infer<ReturnType < typeof resetForgotPassword>>['body']
export type LogindDto = z.infer<ReturnType < typeof  login>>['body']