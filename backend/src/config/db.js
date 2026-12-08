import mongoose from 'mongoose';

// Connects Express server to MongoDB using MONGO_URI from .env.
export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is missing in backend/.env');
  }

  await mongoose.connect(uri);
  console.log('MongoDB connected');
}

