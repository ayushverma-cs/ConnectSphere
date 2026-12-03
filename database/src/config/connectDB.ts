import mongoose from 'mongoose';
let connectionAttempt:Promise<typeof mongoose.connection>|null=null;
export async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri) throw new Error('MONGODB_URI is required');
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if(connectionAttempt)return connectionAttempt;
  connectionAttempt=(async()=>{
    mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));
    mongoose.connection.on('error', error => console.error('MongoDB connection error:', error.message));
    await mongoose.connect(uri, { autoIndex: true });
    await Promise.all(mongoose.modelNames().map(name=>mongoose.model(name).init()));
    console.info(`MongoDB connected: ${mongoose.connection.name}`);
    return mongoose.connection;
  })();
  try{return await connectionAttempt;}finally{connectionAttempt=null;}
}
