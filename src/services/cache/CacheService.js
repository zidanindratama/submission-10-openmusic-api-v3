import redis from "redis";
import config from "../../utils/config.js";

export default class CacheService {
  constructor() {
    this._client = redis.createClient({ url: `redis://${config.redis.host}` });
    this._client.on("error", (e) => console.error("Redis Error", e));
    this._client.connect();
    this.ttl = config.redis.ttlSeconds;
  }
  get(key) {
    return this._client.get(key);
  }
  set(key, value) {
    return this._client.set(key, value, { EX: this.ttl });
  }
  del(key) {
    return this._client.del(key);
  }
}
