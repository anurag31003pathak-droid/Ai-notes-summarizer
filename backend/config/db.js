import mongoose from 'mongoose';

let mongoConnected = false;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri) {
    console.log('[DB] MONGODB_URI not set. Running in Local Demo Storage Mode.');
    mongoConnected = false;
    return false;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    mongoConnected = true;
    console.log(`[DB] MongoDB connected: ${mongoose.connection.host}`);
    return true;
  } catch (error) {
    console.warn(`[DB] MongoDB connection failed (${error.message}). Falling back to Local Demo Storage Mode.`);
    mongoConnected = false;
    return false;
  }
};

export const isMongoConnected = () => mongoConnected && mongoose.connection.readyState === 1;

export const getDbMode = () => (isMongoConnected() ? 'mongodb' : 'demo');
