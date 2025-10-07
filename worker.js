import amqp from "amqplib";
import config from "./src/utils/config.js";
import MailSender from "./src/services/mail/MailSender.js";
import PlaylistsService from "./src/services/postgres/PlaylistsService.js";

const run = async () => {
  const conn = await amqp.connect(config.rabbitMq.server);
  const ch = await conn.createChannel();
  await ch.assertQueue(config.rabbitMq.queue, { durable: true });

  const playlists = new PlaylistsService(); // collabService tidak diperlukan untuk export
  const mailer = new MailSender();

  ch.consume(
    config.rabbitMq.queue,
    async (msg) => {
      try {
        const { playlistId, targetEmail } = JSON.parse(msg.content.toString());
        const playlist = await playlists.getPlaylistWithSongsForExport(
          playlistId
        );
        const json = JSON.stringify({ playlist }, null, 2);
        await mailer.sendJSON(
          targetEmail,
          `playlist-${playlist.id}.json`,
          json
        );
        ch.ack(msg);
      } catch (e) {
        console.error(e);
        ch.nack(msg, false, true);
      }
    },
    { noAck: false }
  );
};

run();
