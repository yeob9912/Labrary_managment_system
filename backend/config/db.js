import mongoose from "mongoose";
import env from "./env.js";

export const connectDB = async (uri = env.mongoUri) => {
    if (!uri) {
        throw new Error("MONGO_URI is not configured");
    }

    await mongoose.connect(uri);
    console.log("MongoDB connected successfully");
};

export default connectDB;
