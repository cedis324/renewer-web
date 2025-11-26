import mongoose from 'mongoose';
import { env } from './env.js';

let isConnected = false;

export async function connectDatabase() {
  if (!env.mongodbUri) {
    return { isConnected: false, message: 'No MongoDB URI provided, using in-memory store.' };
  }

  if (isConnected) {
    return { isConnected: true, message: 'Already connected to MongoDB.' };
  }

  try {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    return { isConnected: true, message: 'MongoDB connection established.' };
  } catch (error) {
    console.warn('⚠️  MongoDB connection failed, falling back to in-memory mode:', error.message);
    return { isConnected: false, message: error.message };
  }
}

export function getConnectionStatus() {
  return isConnected;
}

export async function disconnectDatabase() {
  if (!isConnected) return;
  await mongoose.disconnect();
  isConnected = false;
}
