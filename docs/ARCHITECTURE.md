# Architecture

```text
React + Vite client ── REST /api/v1 ── Express services ── @connectsphere/database ── MongoDB
        │                                      │
        └────────── Socket.IO client ──────────┴── authenticated Socket.IO rooms
```

The client is split into auth context, API/socket clients, route pages and feature views. Protected routes wait for `/auth/me`; on expiry Axios attempts refresh once and retries the failed request.

The server keeps Express app setup, auth middleware, request validation, feature routes, session services and the Socket.IO gateway in separate modules. JWT access tokens are short lived and carried in HttpOnly cookies. Refresh values are random opaque strings; only their SHA-256 hashes are stored. Refresh rotates the old session and issues a new pair.

Socket middleware verifies the access cookie when opening a connection. Every conversation join, send, typing and read event checks membership against MongoDB. The sender ID comes from the verified socket context. Message creation commits to MongoDB before broadcast and ack. Client IDs and a compound unique index make retries idempotent.

Contacts are owned relations, and private conversation participants are stored as ObjectId references. Messages are separate documents; receipts are keyed by message and recipient. The server uses local disk for profile images while exposing a storage URL. This can be replaced with an object storage adapter in a later phase.
