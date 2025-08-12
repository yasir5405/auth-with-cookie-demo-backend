import mongoose, { Document } from "mongoose";

const Schema = mongoose.Schema;
const ObjectId = Schema.ObjectId;

interface IUser extends Document {
  fullName: string;
  username: string;
  password: string;
}

const userSchema = new Schema<IUser>(
  {
    fullName: {
      type: String,
      required: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const UserModel = mongoose.model("users", userSchema);

export { UserModel };
