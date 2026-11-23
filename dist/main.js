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
const app = (0, express_1.default)();
app.use(express_1.default.json(), (0, cors_1.default)());
app.use("/assets", express_1.default.static("./assets"));
(0, connection_db_js_1.bootstarpDB)(app, config_js_1.PORT);
app.use("/auth", index_1.authenticationController);
app.use("/user", index_1.userController);
app.use("/follow", index_1.followController);
app.all("/", async (req, res, next) => {
    return res.status(200).send({ message: "Hello Social App" });
});
app.use(index_2.globleErrorHandeling);
