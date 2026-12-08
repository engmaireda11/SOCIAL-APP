"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cacheService = exports.CacheService = void 0;
const config_js_1 = require("../../config.js");
const redis_1 = require("redis");
class CacheService {
    client;
    constructor() {
        this.client = (0, redis_1.createClient)({ url: config_js_1.REDIS_URL });
        this.connect();
    }
    async connect() {
        try {
            await this.client.connect();
        }
        catch (error) {
            console.error("Redis connection error:", error);
            throw error;
        }
    }
    async set({ key, value, ttl = undefined, }) {
        if (typeof value == "object") {
            value = JSON.stringify(value);
        }
        return await this.client.set(key, value, { ...(ttl ? { EX: ttl } : {}) });
    }
    async get({ key }) {
        let value = await this.client.get(key);
        try {
            return await JSON.parse(value);
        }
        catch (error) {
            return value;
        }
    }
    async exist({ key }) {
        return await this.client.exists(key);
    }
    async update({ key, value, ttl = undefined, }) {
        if (!(await this.exist({ key }))) {
            return 0;
        }
        return await this.set({
            key,
            value,
            ...(ttl !== undefined ? { ttl } : {}),
        });
    }
    async del({ key }) {
        return await this.client.del(key);
    }
    async ttl({ key }) {
        return await this.client.ttl(key);
    }
    async expire({ key, ttl }) {
        return await this.client.expire(key, ttl);
    }
    async keys({ prefix }) {
        return await this.client.keys(`${prefix}*`);
    }
    async incrBy({ key, value = 1 }) {
        return await this.client.incrBy(key, value);
    }
    async sadd({ key, value }) {
        return await this.client.sAdd(key, value);
    }
    async srem({ key, value }) {
        return await this.client.sRem(key, value);
    }
    async smembers({ key }) {
        return await this.client.sMembers(key);
    }
    async scard({ key }) {
        return await this.client.sCard(key);
    }
}
exports.CacheService = CacheService;
exports.cacheService = new CacheService();
