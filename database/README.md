# Database workspace

This package owns the Mongoose connection, schemas and indexes. The Express server imports its compiled exports and does not define database schemas.

Run `npm run build:database` from the repository root to compile it. Configure `MONGODB_URI` in the root `.env`. To add the two development accounts and their profile, contact and private conversation, run `npm run seed` from the root. Development seed credentials are documented in the root README.

Models are in `src/models/`; `src/config/connectDB.ts` owns connection management. Message bodies are stored in `Message`; message contents are not embedded in `Conversation`.
