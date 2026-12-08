import { config } from "dotenv";
import { resolve } from "node:path";

export const NODE_ENV :string = process.env.NODE_ENV ?? `development` as string
 config ({path:resolve(`.env.${NODE_ENV}`)})
 export const PORT :number =parseInt(process.env.PORT??'3000') as number
 export const DB_URI :string =process.env.DB_URI as string

  export const SALT :number =parseInt(process.env.SALT??'12') as number
  export const IV_LENGTH :number =parseInt(process.env.IV_LENGTH??'16') as number
  export const ENC_KEY :string =process.env.ENC_KEY as string


  export const ACCESS_ADMIN_TOKEN_SIGNATURE :string =process.env.ACCESS_ADMIN_TOKEN_SIGNATURE as string
  export const ACCESS_USER_TOKEN_SIGNATURE :string =process.env.ACCESS_USER_TOKEN_SIGNATURE as string
  export const ACCESS_TOKEN_EXPIRES_IN :number =parseInt(process.env.ACCESS_TOKEN_EXPIRES_IN??'1800') as number


  export const REFRESH_TOKEN_EXPIRES_IN :number =parseInt(process.env.REFRESH_TOKEN_EXPIRES_IN??'31536000') as number
  export const REFRESH_ADMIN_TOKEN_SIGNATURE :string =process.env.REFRESH_ADMIN_TOKEN_SIGNATURE as string
  export const REFRESH_USER_TOKEN_SIGNATURE :string =process.env.REFRESH_USER_TOKEN_SIGNATURE  as string 
  export const REDIS_URL :string =process.env.REDIS_URL as string 
  
  

  export const WEB_CLIENT_IDS : string[]=process.env.WEB_CLIENT_IDS?.split(",")  as string[] 

  export const APP_PASSWORD :string =process.env.APP_PASSWORD as string
  export const APP_EMAIL :string =process.env.APP_EMAIL as string
  export const APPLICATION_NAME :string =process.env.APPLICATION_NAME as string
  export const AWS_S3_SECRET_KEY :string =process.env.AWS_S3_SECRET_KEY as string
  export const AWS_S3_ACCESS_KEY_ID :string =process.env.AWS_S3_ACCESS_KEY_ID as string
  export const BUKET :string =process.env.BUKET as string
  export const REGION :string =process.env.REGION as string
    export const AWS_S3_EXPIRES_IN :number =parseInt(process.env.AWS_S3_EXPIRES_IN??'3600') as number
