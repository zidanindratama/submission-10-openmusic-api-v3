import nodemailer from "nodemailer";
import config from "../../utils/config.js";

export default class MailSender {
  constructor() {
    this._transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465,
      auth: { user: config.smtp.user, pass: config.smtp.pass },
    });
  }

  sendJSON(to, filename, json) {
    return this._transporter.sendMail({
      from: `"OpenMusic" <${config.smtp.user}>`,
      to,
      subject: "Hasil Ekspor Playlist",
      text: "Terlampir hasil ekspor playlist Anda dalam format JSON.",
      attachments: [
        { filename, content: json, contentType: "application/json" },
      ],
    });
  }
}
