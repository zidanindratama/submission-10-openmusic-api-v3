const routes = (handler) => [
  {
    method: "POST",
    path: "/albums",
    handler: (r, h) => handler.postAlbum(r, h),
    options: { auth: false },
  },
  {
    method: "GET",
    path: "/albums/{id}",
    handler: (r) => handler.getAlbumById(r),
    options: { auth: false },
  },
  {
    method: "PUT",
    path: "/albums/{id}",
    handler: (r) => handler.putAlbumById(r),
    options: { auth: false },
  },
  {
    method: "DELETE",
    path: "/albums/{id}",
    handler: (r) => handler.deleteAlbumById(r),
    options: { auth: false },
  },

  {
    method: "POST",
    path: "/albums/{id}/covers",
    handler: (r, h) => handler.postAlbumCover(r, h),
    options: {
      auth: false,
      payload: {
        maxBytes: 512000,
        output: "stream",
        parse: true,
        multipart: true,
      },
    },
  },

  {
    method: "POST",
    path: "/albums/{id}/likes",
    handler: (r, h) => handler.postLike(r, h),
    options: { auth: "openmusic_jwt" },
  },
  {
    method: "DELETE",
    path: "/albums/{id}/likes",
    handler: (r) => handler.deleteLike(r),
    options: { auth: "openmusic_jwt" },
  },
  {
    method: "GET",
    path: "/albums/{id}/likes",
    handler: (r, h) => handler.getLikes(r, h),
    options: { auth: false },
  },
];

export default routes;
