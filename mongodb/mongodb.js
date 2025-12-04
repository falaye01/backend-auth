import mongoose from "mongoose";

const connectDB = async () => {
  const URL = process.env.MONGO_URI;

  if (!URL) {
    console.error(" MongoDB URL not found in environment variables.");
    return;
  }

  try {
    await mongoose.connect(URL);
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
  }
};

export default connectDB;
