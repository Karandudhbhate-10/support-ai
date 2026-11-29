import mongoose from "mongoose";

// global cache (important for Next.js)
const cached = (globalThis.mongooseCache ??= {
  conn: null,
  promise: null,
});

export async function connectDb() {
  if (cached.conn) {
    return cached.conn;
  }

  const MONGO_URL = process.env.MONGO_URL;
  if (!MONGO_URL) {
    throw new Error("MONGO_URL is missing in env");
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGO_URL, {
      dbName: "test",
      bufferCommands: false,
      serverSelectionTimeoutMS: 5000,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}
