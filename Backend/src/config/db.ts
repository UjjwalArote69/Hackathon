import mongoose from "mongoose";
import { env } from "./env.js";

export const connectDB = async (): Promise<void> => {
  try {
    console.log(`Connecting to MongoDB: ${env.MONGODB_URI}`);
    await mongoose.connect(env.MONGODB_URI);

    const ngoCollection = mongoose.connection.collection("ngos");
    await ngoCollection.createIndex({ location: "2dsphere" });

    console.log("MongoDB connected, 2dsphere index ensured on NGO.location");
  } catch (err) {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  }
};
