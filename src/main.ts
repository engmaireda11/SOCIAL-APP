
import express from "express";
import { authenticationController, followController, postController, userController } from "./modules/index";
import { globleErrorHandeling } from "./middleware/index";
import { PORT } from "./config.js";
import { bootstarpDB } from "./DB/connection.db.js";
import cors from "cors";
import {promisify} from "node:util"
import {pipeline} from "node:stream"
import  { cloudServices, notificationService} from './common/service'
import { commentController } from "./modules/comment/index.js";
import { notificationController } from "./modules/notification/index.js";
const s3ResponsePipe = promisify(pipeline)


const app:express.Application =express()
app.use(express.json(),cors())
app.use("/assets", express.static("./assets"));
bootstarpDB(app,PORT)

app.use("/auth",authenticationController)
app.use("/user",userController)
app.use("/follow",followController)
app.use("/post",postController)
app.use("/comment",commentController)
app.use("/notification", notificationController);

app.get("/uploads/pre-signed/*path",async (req:express.Request,res:express.Response,next:express.NextFunction)=>{
const Key = (req.params.path as string[]).join("/")
const {download='false',fileName=(req.params.path as string[]).pop()} =  req.query as {download?:'true'|'false', fileName?:string}
const url =await cloudServices.createPresignedFetchAssetLink({Key, download, fileName})
return   res.status(200).send({message:"Done" ,data:url})
})


app.get("/uploads/*path",async (req:express.Request,res:express.Response,next:express.NextFunction)=>{
const Key = (req.params.path as string[]).join("/")
const {download='false',fileName=(req.params.path as string[]).pop()} =  req.query as {download?:'true'|'false', fileName?:string}
const {Body} =await cloudServices.getAsset({Key})
res.set("cross-origin-resource-policy","cross-origin")

if(download=='true'){
    res.setHeader('Content-Disposition',`attachment; filename=${fileName}`)
}

    return await s3ResponsePipe (Body as NodeJS.ReadableStream,res)
})
app.post("/send-notification",async (req:express.Request,res:express.Response,next:express.NextFunction):Promise<express.Response>=>{
    const {title,body,token} = req.body as {title:string,body:string,token:string}
    await  notificationService.sendNotification({token,notification:{title:"TEST 5000",body:"lorem 2000"}})
    console.log({token});
    
 return   res.status(200).send({message:"Hello Social App"})
})
app.all("/",async (req:express.Request,res:express.Response,next:express.NextFunction):Promise<express.Response>=>{
 return   res.status(200).send({message:"Hello Social App"})
})
app.use(globleErrorHandeling)
