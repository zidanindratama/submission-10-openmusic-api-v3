import amqp from "amqplib";
import config from "../../utils/config.js";

export default class ProducerService {
  async send(message) {
    const conn = await amqp.connect(config.rabbitMq.server);
    const ch = await conn.createChannel();
    try {
      await ch.assertQueue(config.rabbitMq.queue, { durable: true });
      ch.sendToQueue(
        config.rabbitMq.queue,
        Buffer.from(JSON.stringify(message)),
        { persistent: true, contentType: "application/json" }
      );
    } finally {
      setTimeout(() => {
        ch.close().catch(() => {});
        conn.close().catch(() => {});
      }, 50);
    }
  }
}
