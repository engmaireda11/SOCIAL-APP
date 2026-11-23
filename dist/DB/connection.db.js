"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.bootstarpDB = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const config_js_1 = require("../config.js");
const bootstarpDB = async (app, port) => {
    try {
        await mongoose_1.default.connect(config_js_1.DB_URI, { serverSelectionTimeoutMS: 30000 });
        console.log('DB connected Successfully');
        app.listen(port, () => {
            console.log(`Sever is runnining`);
        });
    }
    catch (error) {
        console.log(error);
        console.log('Fail to connect to DB');
    }
};
exports.bootstarpDB = bootstarpDB;
