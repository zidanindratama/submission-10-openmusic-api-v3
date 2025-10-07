import routes from "./routes.js";
import ExportsHandler from "./handler.js";

export default {
  name: "exports",
  register: async (
    server,
    { playlistsService, producerService, validator }
  ) => {
    const h = new ExportsHandler(playlistsService, producerService, validator);
    server.route(routes(h));
  },
};
