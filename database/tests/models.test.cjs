const test = require('node:test');
const assert = require('node:assert/strict');
const User = require('../dist/models/User').default;
const UserProfile = require('../dist/models/UserProfile').default;
const Contact = require('../dist/models/Contact').default;
const Conversation = require('../dist/models/Conversation').default;
const Message = require('../dist/models/Message').default;
const MessageReceipt = require('../dist/models/MessageReceipt').default;
const Session = require('../dist/models/Session').default;

const indexes = model => model.schema.indexes();
test('User enforces unique email and username and hides the password hash', () => {
  assert.ok(indexes(User).some(([keys, options]) => keys.email === 1 && options.unique));
  assert.ok(indexes(User).some(([keys, options]) => keys.username === 1 && options.unique));
  assert.equal(User.schema.path('passwordHash').options.select, false);
});
test('Profile has one record per user', () => {
  assert.ok(indexes(UserProfile).some(([keys, options]) => keys.userId === 1 && options.unique));
});
test('Contact rejects self-contact and prevents duplicates', async () => {
  const id = new (require('mongoose').Types.ObjectId)();
  const contact = new Contact({ userId: id, contactUserId: id });
  await assert.rejects(contact.validate(), error => Boolean(error.name === 'ValidationError' && error.errors.contactUserId));
  assert.ok(indexes(Contact).some(([keys, options]) => keys.userId === 1 && keys.contactUserId === 1 && options.unique));
});
test('Private conversations have a sparse unique participant key', () => {
  assert.ok(indexes(Conversation).some(([keys, options]) => keys.participantKey === 1 && options.unique && options.sparse));
  assert.ok(indexes(Conversation).some(([keys]) => keys.participants === 1));
});
test('Messages have idempotency and cursor history indexes', () => {
  assert.ok(indexes(Message).some(([keys, options]) => keys.senderId === 1 && keys.clientMessageId === 1 && options.unique));
  assert.ok(indexes(Message).some(([keys]) => keys.conversationId === 1 && keys.createdAt === -1 && keys._id === -1));
});
test('Receipts are unique per message and reader; sessions expire with TTL', () => {
  assert.ok(indexes(MessageReceipt).some(([keys, options]) => keys.messageId === 1 && keys.userId === 1 && options.unique));
  assert.ok(indexes(Session).some(([keys, options]) => keys.expiresAt === 1 && options.expireAfterSeconds === 0));
});
