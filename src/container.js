import AlbumsService from "./services/postgres/AlbumsService.js";
import SongsService from "./services/postgres/SongsService.js";
import UsersService from "./services/postgres/UsersService.js";
import AuthenticationsService from "./services/postgres/AuthenticationsService.js";
import PlaylistsService from "./services/postgres/PlaylistsService.js";
import CollaborationsService from "./services/postgres/CollaborationsService.js";
import PlaylistActivitiesService from "./services/postgres/PlaylistActivitiesService.js";
import CacheService from "./services/cache/CacheService.js";
import LocalStorageService from "./services/storage/LocalStorageService.js";
import ProducerService from "./services/rabbitmq/ProducerService.js";

import AlbumsValidator from "./validator/albums/index.js";
import SongsValidator from "./validator/songs/index.js";
import UsersValidator from "./validator/users/index.js";
import AuthValidator from "./validator/authentications/index.js";
import PlaylistsValidator from "./validator/playlists/index.js";
import ExportsValidator from "./validator/exports/index.js";

import TokenManager from "./tokenize/TokenManager.js";

const cacheService = new CacheService();

const collaborationsService = new CollaborationsService();
const albumsService = new AlbumsService(cacheService);
const songsService = new SongsService();
const usersService = new UsersService();
const authService = new AuthenticationsService();
const playlistsService = new PlaylistsService(collaborationsService);
const activitiesService = new PlaylistActivitiesService();
const storageService = new LocalStorageService();
const producerService = new ProducerService();

const container = {
  services: {
    albumsService,
    songsService,
    usersService,
    authService,
    playlistsService,
    collaborationsService,
    activitiesService,
    cacheService,
    storageService,
    producerService,
  },
  validators: {
    AlbumsValidator,
    SongsValidator,
    UsersValidator,
    AuthValidator,
    PlaylistsValidator,
    ExportsValidator,
  },
  utils: {
    TokenManager,
  },
};

export default container;
