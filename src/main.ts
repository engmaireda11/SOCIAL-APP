
import express from "express";
import { authenticationController, followController, userController } from "./modules/index";
import { globleErrorHandeling } from "./middleware/index";
import { PORT } from "./config.js";
import { bootstarpDB } from "./DB/connection.db.js";
import cors from "cors";

const app:express.Application =express()
app.use(express.json(),cors())
app.use("/assets", express.static("./assets"));
bootstarpDB(app,PORT)

app.use("/auth",authenticationController)
app.use("/user",userController)
app.use("/follow",followController)
app.all("/",async (req:express.Request,res:express.Response,next:express.NextFunction):Promise<express.Response>=>{
 return   res.status(200).send({message:"Hello Social App"})
})
app.use(globleErrorHandeling)
