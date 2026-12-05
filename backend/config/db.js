
import { MongoClient } from "mongodb";

let db;
let client;

export const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing");
    }

    if (!process.env.DB_NAME) {
      throw new Error("DB_NAME is missing");
    }

    client = new MongoClient(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    });

    await client.connect();

    db = client.db(process.env.DB_NAME);

    await db.command({ ping: 1 });

    console.log("MongoDB Connected Successfully");

    return db;
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);

    if (client) {
      await client.close().catch(() => {});
    }

    process.exit(1);
  }
};

export const getDB = () => {
  if (!db) {
    throw new Error("Database is not connected");
  }

  return db;
};
