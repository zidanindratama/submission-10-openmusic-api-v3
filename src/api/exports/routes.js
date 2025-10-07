export default (handler) => [
  {
    method: "POST",
    path: "/export/playlists/{id}",
    handler: (r, h) => handler.postExport(r, h),
    options: { auth: "openmusic_jwt" },
  },
];
