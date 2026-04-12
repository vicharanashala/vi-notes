import { ENV } from "@/env";
import mongoose from "mongoose";

const uri = ENV.MONGODB_URI;
const dbName = ENV.DATABASE_NAME;

interface CachedConnection {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var _db: CachedConnection | undefined;
}

const cached = global._db ?? { conn: null, promise: null };

export default async function connectToDatabase() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    console.info("🔄 Connecting to DB...");

    cached.promise = mongoose.connect(uri, { dbName, bufferCommands: false });
  }

  try {
    cached.conn = await cached.promise;
    console.info("✅ Connected to DB");
  } catch (error) {
    cached.promise = null;
    throw error;
  }

  global._db = cached;
  return cached.conn;
}
