import autoBind from "auto-bind";

export default class ExportsHandler {
  constructor(playlistsService, producer, validator) {
    this._playlists = playlistsService;
    this._producer = producer;
    this._validator = validator;
    autoBind(this);
  }

  async postExport(request, h) {
    this._validator.validateExportPayload(request.payload);
    const { id: playlistId } = request.params;
    const { id: userId } = request.auth.credentials;

    await this._playlists.verifyPlaylistOwner(playlistId, userId);

    await this._producer.send({
      playlistId,
      targetEmail: request.payload.targetEmail,
    });

    return h
      .response({
        status: "success",
        message: "Permintaan Anda sedang kami proses",
      })
      .code(201);
  }
}
