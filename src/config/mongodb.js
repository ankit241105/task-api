import mongoose from 'mongoose';

export async function connect() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');
}

export async function disconnect() {
  await mongoose.disconnect();
  console.log('MongoDB disconnected');
}

export function isHealthy() {
  return mongoose.connection.readyState === 1;
}

export const connection = mongoose.connection;
