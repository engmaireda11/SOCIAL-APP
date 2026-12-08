"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationService = exports.NotificationService = void 0;
const firebase_admin_1 = require("firebase-admin");
const messaging_1 = require("firebase-admin/messaging");
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const index_js_1 = require("./index.js");
class NotificationService {
    client;
    cacheService;
    constructor() {
        this.client = (0, firebase_admin_1.initializeApp)({
            credential: (0, firebase_admin_1.cert)(JSON.parse((0, node_fs_1.readFileSync)((0, node_path_1.resolve)('./src/config/social-app-c8a6e-firebase-adminsdk-fbsvc-19e59d0580.json'))))
        });
        this.cacheService = new index_js_1.CacheService();
    }
    async sendNotification({ token, notification }) {
        return await (0, messaging_1.getMessaging)(this.client).send({
            token, notification
        });
    }
    async sendNotifications({ tokens, notification }) {
        return await Promise.allSettled(tokens.map(token => this.sendNotification({ token, notification })));
    }
    key({ userId }) {
        return `user:FCM:${userId.toString()}`;
    }
    async addFCM({ userId, FCM }) {
        return await this.cacheService.sadd({ key: this.key({ userId }), value: FCM });
    }
    async removeFCM({ userId, FCM }) {
        return await this.cacheService.srem({ key: this.key({ userId }), value: FCM });
    }
    async getFCMs({ userId }) {
        return await this.cacheService.smembers({ key: this.key({ userId }) });
    }
    async hasFCMs({ userId }) {
        return await this.cacheService.scard({ key: this.key({ userId }) });
    }
    async removeFCMUser({ userId }) {
        return await this.cacheService.del({ key: this.key({ userId }) });
    }
}
exports.NotificationService = NotificationService;
exports.notificationService = new NotificationService();
