import routes from "./routes.js";
import AlbumsHandler from "./handler.js";

export default {
  name: "albums",
  register: async (server, { service, validator, storage }) => {
    const handler = new AlbumsHandler(service, validator, storage);
    server.route(routes(handler));
  },
};
