
import {App, cert, initializeApp} from "firebase-admin"
import {getMessaging} from "firebase-admin/messaging"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { CacheService } from "./index.js"
import mongoose from "mongoose"

type UserIdType =mongoose.Types.ObjectId |string
export class NotificationService {
    private client :App
    private cacheService: CacheService
    constructor(){
        this.client = initializeApp({
            credential:cert(JSON.parse(readFileSync(resolve('./src/config/social-app-c8a6e-firebase-adminsdk-fbsvc-19e59d0580.json')) as unknown as string))
        })
        this.cacheService = new CacheService()
    }

    async sendNotification ({
        token,notification
    }:{token:string ,notification:{title:string,body:string,imageUrl?:string}}){

        return await getMessaging(this.client).send({
             token,notification
        })

    }
    async sendNotifications ({
        tokens,notification
    }:{tokens:string[] ,notification:{title:string,body:string,imageUrl?:string}}){

        return await Promise.allSettled(tokens.map(token => this.sendNotification({token,notification})))

    }


    key({userId}:{userId:UserIdType}){
        return `user:FCM:${userId.toString()}`
    }

    async addFCM ({userId,FCM}:{userId:UserIdType,FCM:string}){
        return await this.cacheService.sadd({key:this.key({userId}),value:FCM})
    }
    async removeFCM ({userId,FCM}:{userId:UserIdType,FCM:string}){
        return await this.cacheService.srem({key:this.key({userId}),value:FCM})
    }
    async getFCMs ({userId}:{userId:UserIdType}){
        return await this.cacheService.smembers({key:this.key({userId})})
    }
    async hasFCMs ({userId}:{userId:UserIdType}){
        return await this.cacheService.scard({key:this.key({userId})})
    }
    async removeFCMUser ({userId}:{userId:UserIdType}){
        return await this.cacheService.del({key:this.key({userId})})
    }
}

export const notificationService =new NotificationService()