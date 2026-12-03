# Database design

The independent `database/` workspace owns Mongoose models. IDs and references use MongoDB ObjectIds. Timestamps are enabled on all primary records.

| Model | Relationship and purpose | Key indexes |
|---|---|---|
| `User` | Credentials, normalized email/username, account name and presence | unique email, unique username, text search |
| `UserProfile` | One-to-one user bio and avatar URL | unique userId |
| `Contact` | Owner's contact relation to another user | unique `{userId, contactUserId}` |
| `Conversation` | Private conversation and participants; messages stay separate | sparse unique participantKey, participants, lastMessageAt |
| `Message` | Text body, sender, conversation, client idempotency key and timestamps | unique `{senderId, clientMessageId}`, `{conversationId, createdAt, _id}` |
| `MessageReceipt` | Delivered/read timestamps for a message and recipient | unique `{messageId, userId}`, recipient/read state |
| `Session` | Hashed rotating refresh token, user and expiry/revocation | unique tokenHash, TTL expiresAt |

Private conversation keys are built by sorting the two ObjectId strings, so concurrent create attempts converge on one conversation. Message history sorts descending by `createdAt` and `_id`; the returned cursor carries both values to avoid ambiguity for messages with the same timestamp.

`connectDB` reads `MONGODB_URI`, avoids an extra connection if already connected, logs connect/disconnect events and builds the declared indexes at startup. Uploaded image bytes live on local disk, not in MongoDB.
