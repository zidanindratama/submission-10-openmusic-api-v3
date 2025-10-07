# 🎵 OpenMusic API v3 (Hapi + PostgreSQL + Redis + RabbitMQ)

**RESTful API** untuk **albums**, **songs**, dan **playlists** (private) dengan **JWT**.
Teknologi: **Node.js (ESM), Hapi, PostgreSQL, Redis** (cache), **RabbitMQ** (export), **SMTP** (email), **Inert** (static).

## ✨ Fitur

- **Auth & Users**: registrasi, login, refresh & logout (JWT).
- **Albums**: CRUD, **upload cover** (`/uploads/*`), **likes** (toggle) + **X-Data-Source: cache/db**.
- **Songs**: CRUD + filter `?title=&performer=`.
- **Playlists** (restricted ke owner/kolaborator): CRUD playlist & songs, **activities** log.
- **Collaborations** (opsional): add/remove kolaborator.
- **Export Playlist**: publish job ke **RabbitMQ**, kirim email via **SMTP** (jalankan **worker**).

---

## 📦 Dependencies Utama

Lihat `package.json` (ringkas):

- Server: `@hapi/hapi`, `@hapi/jwt`, `@hapi/inert`, `joi`, `pg`
- Infra: `redis`, `amqplib`, `nodemailer`, `dotenv`
- Migrate: `node-pg-migrate`, `dotenv-cli`
- Dev: `nodemon`, `eslint`

---

## ⚙️ Environment Variables

Buat **`.env`** di root (rekomendasi simpan contoh sebagai `.env.example`):

```ini
# Database
PGHOST=localhost
PGPORT=5432
PGDATABASE=openmusicv3
PGUSER=postgres
PGPASSWORD=your_db_password

# JWT
ACCESS_TOKEN_KEY=supersecretaccesstoken
REFRESH_TOKEN_KEY=supersecretrefreshtoken
ACCESS_TOKEN_AGE=3600

# Server
PORT=5000
HOST=0.0.0.0
APP_BASE_URL=http://localhost:5000

# RabbitMQ
RABBITMQ_SERVER=amqp://localhost

# Redis
REDIS_SERVER=127.0.0.1:6379

# SMTP (untuk email export playlist)
SMTP_HOST=smtp.mailtrap.io
SMTP_PORT=2525
SMTP_USER=your_smtp_user
SMTP_PASSWORD=your_smtp_password
```

> `APP_BASE_URL` dipakai untuk meng-generate URL publik cover: `http://localhost:5000/uploads/<filename>`.

---

## 🐳 Docker (Redis & RabbitMQ)

**`docker-compose.yml`** (root project):

```yaml
version: "3.9"

services:
  redis:
    image: redis:7-alpine
    container_name: openmusic-redis
    ports:
      - "6379:6379"
    restart: always

  rabbitmq:
    image: rabbitmq:3-management
    container_name: openmusic-rabbitmq
    ports:
      - "5672:5672" # AMQP (amqplib)
      - "15672:15672" # UI Management
    environment:
      RABBITMQ_DEFAULT_USER: openmusic
      RABBITMQ_DEFAULT_PASS: supersecret
    restart: always
```

**Jalankan:**

```bash
docker compose up -d
# RabbitMQ UI: http://localhost:15672  (user: openmusic, pass: supersecret)
# Redis: localhost:6379
```

---

## 📂 Struktur Proyek (ringkas)

```
submission-09-openmusic-api-v3/
├─ .env(.example)
├─ docker-compose.yml
├─ migrations/                 # node-pg-migrate
│   └─ 001_init.cjs
├─ src/
│  ├─ server.js                # Hapi setup, auth, Inert, error handler, route logs
│  ├─ container.js             # DI: services, validators, utils
│  ├─ api/
│  │   ├─ albums/              # + covers, likes
│  │   ├─ songs/
│  │   ├─ users/
│  │   ├─ authentications/
│  │   ├─ playlists/
│  │   ├─ collaborations/      # opsional
│  │   ├─ activities/          # opsional
│  │   └─ exports/             # POST /export/playlists/{id}
│  ├─ services/
│  │   ├─ postgres/            # AlbumsService, ...
│  │   ├─ cache/               # CacheService (Redis)
│  │   ├─ storage/             # LocalStorageService (cover)
│  │   └─ rabbitmq/            # ProducerService
│  ├─ validator/               # Joi
│  └─ tokenize/TokenManager.js
├─ worker.js                   # consumer export playlist (jalankan terpisah)
└─ package.json
```

---

## 🧰 Scripts (NPM)

| Script                  | Fungsi                                                    |
| ----------------------- | --------------------------------------------------------- |
| `npm run dev`           | Jalankan server dev dengan `nodemon`                      |
| `npm start`             | Jalankan server (prod)                                    |
| `npm run worker`        | Jalankan **worker** (`worker.js`) untuk export playlist   |
| `npm run migrate`       | Jalankan migrasi `node-pg-migrate up`                     |
| `npm run migrate:down`  | Rollback satu langkah                                     |
| `npm run migrate:reset` | Redo migrasi                                              |
| `npm run db:setup`      | (Opsional) eksekusi skrip SQL bootstrap di `./sql/run.js` |
| `npm run lint`          | Linting                                                   |
| `npm run lint:fix`      | Lint + fix                                                |

> Semua perintah migrasi menggunakan `dotenv -e .env` (dari `dotenv-cli`).

---

## ▶️ Menjalankan Proyek (Dev)

1. **Install dependencies**

```bash
npm install
```

2. **Siapkan DB**

```sql
CREATE DATABASE openmusicv3;
```

Buat `.env` dari contoh di atas.

3. **Migrasi schema**

```bash
npm run migrate
```

4. **Start Redis & RabbitMQ**

```bash
docker compose up -d
```

5. **Start server**

```bash
npm run dev
# http://localhost:5000
```

6. **Start worker (export playlist)**

```bash
npm run worker
```

> **Note**: Worker membaca pesan dari RabbitMQ, mengambil data playlist, men-generate file (CSV/JSON), lalu mengirim via **SMTP**.

---

## 🔐 Autentikasi (JWT)

- **Login**: `POST /authentications`

  ```json
  { "username": "dicoding", "password": "secret" }
  ```

  Respon:

  ```json
  {
    "status": "success",
    "data": { "accessToken": "...", "refreshToken": "..." }
  }
  ```

- **Gunakan token**: `Authorization: Bearer <accessToken>`
- **Refresh**: `PUT /authentications` → `{ "refreshToken": "..." }`
- **Logout**: `DELETE /authentications`

---

## 📡 Endpoints Utama

### Users & Auth

- `POST /users`
- `POST /authentications`
- `PUT /authentications`
- `DELETE /authentications`

### Albums (public)

- `POST /albums`
- `GET /albums/{id}`
- `PUT /albums/{id}`
- `DELETE /albums/{id}`
- `POST /albums/{id}/covers` _(multipart: `cover`)_
- `POST /albums/{id}/likes` _(auth)_
- `DELETE /albums/{id}/likes` _(auth)_
- `GET /albums/{id}/likes` _(public, header `X-Data-Source`)_

### Songs (public)

- `POST /songs`
- `GET /songs?title=&performer=`
- `GET /songs/{id}`
- `PUT /songs/{id}`
- `DELETE /songs/{id}`

### Playlists (auth)

- `POST /playlists`
- `GET /playlists`
- `DELETE /playlists/{id}`
- `POST /playlists/{id}/songs`
- `GET /playlists/{id}/songs`
- `DELETE /playlists/{id}/songs`
- `GET /playlists/{id}/activities`

### Collaborations (auth, opsional)

- `POST /collaborations`
- `DELETE /collaborations`

### Export (auth)

- `POST /export/playlists/{id}`
  Body:

  ```json
  { "targetEmail": "user@example.com" }
  ```

### Static

- `GET /uploads/{param*}`

---

## 🖼️ Contoh cURL

**Upload cover:**

```bash
curl -X POST http://localhost:5000/albums/album-123/covers \
  -H "Content-Type: multipart/form-data" \
  -F "cover=@./cover.jpg"
```

**Like / Unlike album:**

```bash
# Like
curl -X POST http://localhost:5000/albums/album-123/likes \
  -H "Authorization: Bearer <ACCESS_TOKEN>"

# Unlike
curl -X DELETE http://localhost:5000/albums/album-123/likes \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

**Export playlist:**

```bash
curl -X POST http://localhost:5000/export/playlists/playlist-xyz \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"targetEmail":"you@example.com"}'
```

---

## 🧪 Pengujian (Postman)

1. Import collection & environment.
2. Set variable `{{port}} = 5000`.
3. Urutan:

   1. Users
   2. Authentications
   3. Albums (+ covers, likes)
   4. Songs
   5. Playlists (+ songs)
   6. Collaborations (opsional)
   7. Activities
   8. Export playlists

4. Bersihkan data:

```sql
TRUNCATE albums, songs, users, authentications, playlists,
         playlist_songs, playlist_song_activities, collaborations
RESTART IDENTITY CASCADE;
```

---

## 🐛 Error Handling

| Kondisi                       | Kode | Body                                                                  |
| ----------------------------- | ---- | --------------------------------------------------------------------- |
| Payload tidak valid           | 400  | `{ "status":"fail","message":"..." }`                                 |
| Token hilang/invalid          | 401  | `{ "status":"fail","message":"..." }`                                 |
| Akses bukan owner/kolaborator | 403  | `{ "status":"fail","message":"..." }`                                 |
| Resource tidak ditemukan      | 404  | `{ "status":"fail","message":"..." }`                                 |
| Error server (fallback)       | 500  | `{ "status":"error","message":"terjadi kegagalan pada server kami" }` |

> Global handler sudah menangani `ClientError`, `Boom` non-server, dan fallback 500.

---

## 🧯 Troubleshooting

- **`X-Data-Source: db` terus?** Pastikan Redis aktif (`docker compose ps`) & `REDIS_SERVER` benar.
- **Export tidak mengirim email?** Pastikan:

  1. RabbitMQ jalan; 2) `npm run worker` aktif; 3) kredensial SMTP valid.

- **Upload cover 413/415?** Cek `payload.maxBytes` (500KB) & `Content-Type: multipart/form-data`.
- **401/403 pada playlist**: pastikan Bearer token benar, dan akun adalah owner/kolaborator.

---

## 🏁 Production

- Pakai secret unik (JWT/DB/Redis/RabbitMQ/SMTP).
- Jalankan migrasi di environment prod.
- Provision Redis & RabbitMQ (managed service/VM).
- Jalankan:

  ```bash
  npm start          # server
  npm run worker     # worker export (proses terpisah)
  ```
