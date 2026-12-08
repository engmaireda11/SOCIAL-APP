import { AnyArray } from "mongoose";
import { REDIS_URL } from "../../config.js";
import { RedisClientType, createClient } from "redis";

export class CacheService {
  private readonly client: RedisClientType;
  constructor() {
    this.client = createClient({ url: REDIS_URL });
    this.connect();
  }

  async connect() {
    try {
      await this.client.connect();
    } catch (error) {
      console.error("Redis connection error:", error);
      throw error;
    }
  }

  async set({
    key,
    value,
    ttl = undefined,
  }: {
    key: string;
    value: any;
    ttl?: number;
  }) {
    if (typeof value == "object") {
      value = JSON.stringify(value);
    }
    return await this.client.set(key, value, { ...(ttl ? { EX: ttl } : {}) });
  }
  async get({ key }: { key: string }) {
    let value = await this.client.get(key);
    try {
      return await JSON.parse(value as string);
    } catch (error) {
      return value;
    }
  }
  async exist({ key }: { key: string }) {
    return await this.client.exists(key);
  }

  async update({
    key,
    value,
    ttl = undefined,
  }: {
    key: string;
    value: any;
    ttl?: number | undefined;
  }) {
    if (!(await this.exist({ key }))) {
      return 0;
    }
    return await this.set({
      key,
      value,
      ...(ttl !== undefined ? { ttl } : {}),
    });
  }
  async del({ key }: { key: string | string[] }) {
    return await this.client.del(key);
  }
  async ttl({ key }: { key: string }) {
    return await this.client.ttl(key);
  }
  async expire({ key, ttl }: { key: string; ttl: number }) {
    return await this.client.expire(key, ttl);
  }
  async keys({ prefix }: { prefix: string }) {
    return await this.client.keys(`${prefix}*`);
  }
  async incrBy({ key, value = 1 }: { key: string; value?: number }) {
    return await this.client.incrBy(key, value);
  }

  async sadd({ key, value }: { key: string; value: string }) {
    return await this.client.sAdd(key, value);
  }

  async srem({ key, value }: { key: string; value: string }) {
    return await this.client.sRem(key, value);
  }

  async smembers({ key }: { key: string }) {
    return await this.client.sMembers(key);
  }
  async scard({ key }: { key: string }) {
    return await this.client.sCard(key);
  }
}

export const cacheService = new CacheService();
