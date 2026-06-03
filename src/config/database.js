import mongoose from 'mongoose';

const defaultMongoUri = 'mongodb://127.0.0.1:27017/nyakiamo_backend';

export async function connectDatabase() {
  const mongoUri = process.env.MONGODB_URI || defaultMongoUri;

  mongoose.set('strictQuery', true);
  await mongoose.connect(mongoUri);
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}