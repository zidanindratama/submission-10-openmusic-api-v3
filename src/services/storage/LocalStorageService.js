import fs from "fs";
import path from "path";
import Boom from "@hapi/boom";
import config from "../../utils/config.js";

export default class LocalStorageService {
  constructor() {
    if (!fs.existsSync(config.uploads.dir)) {
      fs.mkdirSync(config.uploads.dir, { recursive: true });
    }
  }

  async writeFile(file, meta, maxBytes = 512000) {
    const ext = (meta.filename || "file").split(".").pop();
    const filename = `cover-${Date.now()}.${ext}`;
    const filepath = path.join(config.uploads.dir, filename);

    const out = fs.createWriteStream(filepath);
    let written = 0;

    return new Promise((resolve, reject) => {
      file.on("data", (chunk) => {
        written += chunk.length;
        if (written > maxBytes) {
          try {
            out.destroy();
          } catch {}
          try {
            file.destroy();
          } catch {}
          fs.unlink(filepath, () => {});
          reject(
            Boom.entityTooLarge("Ukuran file melebihi batas 512000 bytes")
          );
        }
      });

      file.pipe(out);

      out.on("finish", () => {
        resolve(`${config.app.baseUrl}/uploads/${filename}`);
      });
      out.on("error", (err) => {
        try {
          fs.unlinkSync(filepath);
        } catch {}
        reject(err);
      });
    });
  }
}
