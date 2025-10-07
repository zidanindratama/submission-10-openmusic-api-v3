import pg from "pg";
import { v4 as uuidv4 } from "uuid";
import NotFoundError from "../../exceptions/NotFoundError.js";
import InvariantError from "../../exceptions/InvariantError.js";

const { Pool } = pg;

export default class AlbumsService {
  constructor(cache) {
    this._pool = new Pool();
    this._cache = cache;
  }

  async addAlbum({ name, year }) {
    const id = `album-${uuidv4()}`;
    const res = await this._pool.query(
      "INSERT INTO albums(id,name,year) VALUES($1,$2,$3) RETURNING id",
      [id, name, year]
    );
    return res.rows[0].id;
  }

  async getAlbumById(id) {
    const a = await this._pool.query(
      'SELECT id,name,year,cover_url AS "coverUrl" FROM albums WHERE id=$1',
      [id]
    );
    if (!a.rowCount) throw new NotFoundError("Album tidak ditemukan");

    const s = await this._pool.query(
      "SELECT id,title,performer FROM songs WHERE album_id=$1",
      [id]
    );

    return { ...a.rows[0], songs: s.rows };
  }

  async editAlbumById(id, { name, year }) {
    const res = await this._pool.query(
      "UPDATE albums SET name=$1, year=$2 WHERE id=$3 RETURNING id",
      [name, year, id]
    );
    if (!res.rowCount) throw new NotFoundError("Album tidak ditemukan");
  }

  async updateAlbumCover(id, url) {
    const r = await this._pool.query(
      "UPDATE albums SET cover_url=$1 WHERE id=$2 RETURNING id",
      [url, id]
    );
    if (!r.rowCount) throw new NotFoundError("Album tidak ditemukan");
  }

  async deleteAlbumById(id) {
    const res = await this._pool.query(
      "DELETE FROM albums WHERE id=$1 RETURNING id",
      [id]
    );
    if (!res.rowCount) {
      throw new NotFoundError("Gagal menghapus album. Id tidak ditemukan");
    }
  }

  async likeAlbum(userId, albumId) {
    await this.getAlbumById(albumId);
    try {
      const id = `like-${uuidv4()}`;
      await this._pool.query(
        "INSERT INTO user_album_likes(id,user_id,album_id) VALUES($1,$2,$3)",
        [id, userId, albumId]
      );
    } catch (e) {
      const msg = String(e.message).toLowerCase();
      if (msg.includes("duplicate") || msg.includes("unique")) {
        throw new InvariantError("Anda sudah menyukai album ini");
      }
      throw e;
    }
    await this._cache.del(`album-likes:${albumId}`);
  }

  async unlikeAlbum(userId, albumId) {
    await this._pool.query(
      "DELETE FROM user_album_likes WHERE user_id=$1 AND album_id=$2",
      [userId, albumId]
    );
    if (this._cache) await this._cache.del(`album-likes:${albumId}`);
  }

  async getAlbumLikes(albumId) {
    const key = `album-likes:${albumId}`;

    if (this._cache) {
      const cached = await this._cache.get(key);
      if (cached != null) {
        return { likes: Number(cached), source: "cache" };
      }
    }

    const { rows } = await this._pool.query(
      "SELECT COUNT(*)::int AS likes FROM user_album_likes WHERE album_id=$1",
      [albumId]
    );
    const likes = rows[0].likes;

    if (this._cache) await this._cache.set(key, String(likes));
    return { likes, source: "db" };
  }
}
