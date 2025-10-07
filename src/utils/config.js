import "dotenv/config";

const config = {
  app: {
    host: process.env.HOST || "0.0.0.0",
    port: process.env.PORT || 5000,
    baseUrl: process.env.APP_BASE_URL || "http://localhost:5000",
  },
  rabbitMq: {
    server: process.env.RABBITMQ_SERVER,
    queue: "export:playlists",
  },
  smtp: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
  redis: {
    host: process.env.REDIS_SERVER,
    ttlSeconds: 60 * 30,
  },
  uploads: {
    dir: "src/storage/file",
    maxBytes: 512000,
  },
};

export default config;
