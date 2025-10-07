import autoBind from "auto-bind";
import Boom from "@hapi/boom";

export default class AlbumsHandler {
  constructor(service, validator, storage) {
    this._service = service;
    this._validator = validator;
    this._storage = storage;
    autoBind(this);
  }

  async postAlbum(request, h) {
    this._validator.validateAlbumPayload(request.payload);
    const albumId = await this._service.addAlbum(request.payload);
    const res = h.response({ status: "success", data: { albumId } });
    res.code(201);
    return res;
  }

  async getAlbumById(request) {
    const album = await this._service.getAlbumById(request.params.id);
    return { status: "success", data: { album } };
  }

  async putAlbumById(request) {
    this._validator.validateAlbumPayload(request.payload);
    await this._service.editAlbumById(request.params.id, request.payload);
    return { status: "success", message: "Album berhasil diperbarui" };
  }

  async deleteAlbumById(request) {
    await this._service.deleteAlbumById(request.params.id);
    return { status: "success", message: "Album berhasil dihapus" };
  }

  async postAlbumCover(request, h) {
    const { cover } = request.payload;

    const ct = cover?.hapi?.headers["content-type"];
    const filename = cover?.hapi?.filename || "";
    const extLooksImage = /\.(png|jpe?g|gif|webp|bmp|tiff?)$/i.test(filename);

    const isImage =
      (typeof ct === "string" && ct.startsWith("image/")) || extLooksImage;

    if (!isImage) {
      throw Boom.badRequest("Tipe konten harus gambar");
    }

    const url = await this._storage.writeFile(cover, cover.hapi, 512000);

    await this._service.updateAlbumCover(request.params.id, url);

    return h
      .response({ status: "success", message: "Sampul berhasil diunggah" })
      .code(201);
  }

  async postLike(request, h) {
    const userId = request.auth.credentials.id;
    await this._service.likeAlbum(userId, request.params.id);
    return h
      .response({ status: "success", message: "Menyukai album." })
      .code(201);
  }

  async deleteLike(request) {
    const userId = request.auth.credentials.id;
    await this._service.unlikeAlbum(userId, request.params.id);
    return { status: "success", message: "Batal menyukai album." };
  }

  async getLikes(request, h) {
    const { likes, source } = await this._service.getAlbumLikes(
      request.params.id
    );
    const res = h.response({ status: "success", data: { likes } });
    if (source === "cache") res.header("X-Data-Source", "cache");
    return res;
  }
}
