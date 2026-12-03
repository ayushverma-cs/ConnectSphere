# ConnectSphere

ConnectSphere is a web-first messaging app foundation for profiles, contacts, private conversations, and real-time text chat. The browser talks to a versioned Express API and Socket.IO; MongoDB models and connection code live in an independent workspace package.

## Included in this implementation

- Email/username registration and sign-in, bcrypt password hashing, short-lived JWT access cookies, rotating opaque refresh cookies, logout/revocation, and protected routes.
- Editable public profile, bio and local profile image upload (5 MB maximum).
- User discovery by display name or username, plus contact add/remove/list.
- Idempotent one-to-one conversation creation, cursor-paginated history, typing indicators, presence, delivery and read receipts.
- Responsive light/dark interface with chat, contacts and profile views.

Voice/video calling, groups, general file attachments, email delivery, offline synchronization and end-to-end encryption are not implemented in this phase. ConnectSphere does not claim end-to-end encryption.

## Stack and layout

- `client/`: React, TypeScript, Vite, Tailwind CSS, React Router, Axios, Socket.IO Client.
- `server/`: Express, TypeScript, Socket.IO, Zod, JWT, bcrypt, Helmet, CORS and rate limiting.
- `database/`: Mongoose models, indexes, connection utility and development seed.
- `shared/`: shared TypeScript socket names and data types.
- npm workspaces at the repository root coordinate builds and development startup.

All MongoDB schemas and database connection code are in `database/`. The server imports the built `@connectsphere/database` package. The browser only calls the API and socket server.

## Requirements

- Node.js 20 or newer and npm.
- A local MongoDB service, or a MongoDB Atlas database and connection string.

## Configure and run

1. Install packages from the repository root:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` in the root. Set `MONGODB_URI` to your local URI or Atlas URI and replace `JWT_ACCESS_SECRET` with a long random value. The API loads the root `.env` regardless of which workspace starts it.

   For production set `NODE_ENV=production`, `COOKIE_SECURE=true`, serve through HTTPS, and use a suitable `COOKIE_SAME_SITE` value for your deployment. Set `CLIENT_URL` to the exact browser origin. Never put secrets in `client/.env`.

3. Start the database, then start both applications:

   ```bash
   npm run dev
   ```

   The Vite app runs at <http://localhost:5173>; the API and Socket.IO run at <http://localhost:5000>. `npm run dev` builds the shared and database packages before launching the two processes.

4. Optional development seed:

   ```bash
   npm run seed
   ```

   This creates `taylor@example.test` and `jordan@example.test` (usernames `taylor` and `jordan`), with the development-only password `ConnectSphere!2026`. Change or remove these accounts before using a shared database.

5. Validate production TypeScript and frontend builds:

   ```bash
   npm run build
   ```

6. Run the database model checks (Node's built-in test runner; no test package required):

   ```bash
   npm test
   ```

## MongoDB Atlas

Create a MongoDB Atlas cluster and database user, allow the development machine's IP in Network Access, then copy the Atlas driver URI into root `.env` as `MONGODB_URI`. URL-encode special characters in the database user's password. Do not commit `.env`; it is ignored by git. Atlas and local MongoDB use the same Mongoose models and indexes.

## Authentication and security notes

Access tokens and rotating refresh tokens are in HttpOnly cookies, with refresh token hashes stored in the `sessions` collection. The refresh token rotates on refresh and logout revokes its session. API auth is rate-limited. Helmet, exact-origin credentialed CORS, Zod validation, response redaction, and server-side membership checks are enabled. For production use HTTPS and a managed secret, configure secure cookies, and use a persistent private storage volume for uploaded avatars.

## API

Base path: `/api/v1`. JSON responses use `{success, message, data}`; errors use `{success:false, message, errors?}`.

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/auth/register` | Create an account and sign in |
| `POST` | `/auth/login` | Sign in with email or username |
| `POST` | `/auth/refresh` | Rotate refresh session and access cookie |
| `POST` | `/auth/logout` | Revoke current refresh session |
| `GET` | `/auth/me` | Current account and profile |
| `GET` | `/users/search?q=...` | Search name and username |
| `GET` | `/users/:id` | Read public profile |
| `PUT` | `/users/profile` | Update own name, username and bio |
| `POST` | `/users/avatar` | Upload own image as multipart `avatar` |
| `GET` | `/contacts` | List own contacts |
| `POST` | `/contacts/:userId` | Add a contact |
| `DELETE` | `/contacts/:userId` | Remove a contact |
| `POST` | `/conversations` | Create or find a private conversation (`userId`) |
| `GET` | `/conversations` | List conversations with preview and unread count |
| `GET` | `/conversations/:id` | Read conversation and participants |
| `GET` | `/conversations/:id/messages?limit=40&cursor=...` | Fetch older history |
| `POST` | `/conversations/:id/messages` | Idempotently persist a text message |
| `POST` | `/conversations/:id/read` | Mark recent incoming messages as read |

`GET /health` is available outside the API prefix. Conversation and user identifiers are MongoDB ObjectIds. History cursors are opaque base64url values returned by the API.

## Socket.IO events

Connections authenticate from the HttpOnly access cookie. A client can only join a conversation it belongs to; the authenticated socket identity is always used as sender.

| Direction | Event | Payload / purpose |
|---|---|---|
| Client → server | `conversation:join` | `{conversationId}`; membership checked before room join |
| Client → server | `conversation:leave` | `{conversationId}` |
| Client → server | `message:send` | `{conversationId, content, clientMessageId}`; ack follows persistence |
| Server → client | `message:created` | Persisted message, emitted to conversation participants |
| Server → client | `message:delivered` | Message and recipient receipt |
| Client → server | `message:read` | `{conversationId, messageIds?}` |
| Server → client | `message:read` | Read receipt for a message |
| Client ↔ server | `typing:start`, `typing:stop` | `{conversationId}`; members only |
| Server → clients | `presence:update` | `{userId, isOnline, lastSeen}` |

Message sends use a unique `{senderId, clientMessageId}` index. Reconnects can safely submit the same client ID again.

## Database

Mongoose models: `User`, `UserProfile`, `Contact`, `Conversation`, `Message`, `MessageReceipt` and `Session`. Indexes enforce unique email, username, contacts, private participant keys, message idempotency, receipt uniqueness and paginated history. Session expiry has a TTL index. See [database/README.md](database/README.md) and [docs/DATABASE_DOCUMENTATION.md](docs/DATABASE_DOCUMENTATION.md).

## Troubleshooting

- **Mongo connection refused:** check that local MongoDB is running or that Atlas IP access, credentials and URI are correct.
- **Socket reports unauthorized:** sign in through the client, verify browser cookies are enabled, and ensure the API and Vite origins match `CLIENT_URL`.
- **Browser cannot call API:** use the default API URL or set `VITE_API_URL`, `VITE_SOCKET_URL` and `VITE_SERVER_URL` in `client/.env` (restart Vite after changes).
- **Avatar does not persist:** check `UPLOAD_DIR` is writable and remains available across server restarts.

See `docs/ARCHITECTURE.md`, `docs/API_DOCUMENTATION.md` and `docs/IMPLEMENTATION_STATUS.md` for implementation details and phase tracking.

For Vercel + Render production configuration and deployment steps, see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
