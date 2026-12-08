"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const index_1 = require("./modules/index");
const index_2 = require("./middleware/index");
const config_js_1 = require("./config.js");
const connection_db_js_1 = require("./DB/connection.db.js");
const cors_1 = __importDefault(require("cors"));
const node_util_1 = require("node:util");
const node_stream_1 = require("node:stream");
const service_1 = require("./common/service");
const index_js_1 = require("./modules/comment/index.js");
const index_js_2 = require("./modules/notification/index.js");
const s3ResponsePipe = (0, node_util_1.promisify)(node_stream_1.pipeline);
const app = (0, express_1.default)();
app.use(express_1.default.json(), (0, cors_1.default)());
app.use("/assets", express_1.default.static("./assets"));
(0, connection_db_js_1.bootstarpDB)(app, config_js_1.PORT);
app.use("/auth", index_1.authenticationController);
app.use("/user", index_1.userController);
app.use("/follow", index_1.followController);
app.use("/post", index_1.postController);
app.use("/comment", index_js_1.commentController);
app.use("/notification", index_js_2.notificationController);
app.get("/uploads/pre-signed/*path", async (req, res, next) => {
    const Key = req.params.path.join("/");
    const { download = 'false', fileName = req.params.path.pop() } = req.query;
    const url = await service_1.cloudServices.createPresignedFetchAssetLink({ Key, download, fileName });
    return res.status(200).send({ message: "Done", data: url });
});
app.get("/uploads/*path", async (req, res, next) => {
    const Key = req.params.path.join("/");
    const { download = 'false', fileName = req.params.path.pop() } = req.query;
    const { Body } = await service_1.cloudServices.getAsset({ Key });
    res.set("cross-origin-resource-policy", "cross-origin");
    if (download == 'true') {
        res.setHeader('Content-Disposition', `attachment; filename=${fileName}`);
    }
    return await s3ResponsePipe(Body, res);
});
app.post("/send-notification", async (req, res, next) => {
    const { title, body, token } = req.body;
    await service_1.notificationService.sendNotification({ token, notification: { title: "TEST 5000", body: "lorem 2000" } });
    console.log({ token });
    return res.status(200).send({ message: "Hello Social App" });
});
app.all("/", async (req, res, next) => {
    return res.status(200).send({ message: "Hello Social App" });
});
app.use(index_2.globleErrorHandeling);
