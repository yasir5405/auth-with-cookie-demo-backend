import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    await mongoose
      .connect(`${process.env.MONGO_URI}`)
      .then(() => console.log("Database connected successfully."))
      .catch((e) => console.log("Error in connecting to the Database: ", e));
  } catch (error) {
    console.log("Error in connecting to the Database: ", error);
  }
};
