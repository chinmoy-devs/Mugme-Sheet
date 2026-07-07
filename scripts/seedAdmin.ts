import mongoose from "mongoose";
import bcrypt from "bcrypt";
import dotenv from "dotenv";

// Load environment variables from .env.local
dotenv.config({ path: ".env.local" });

const MONGODB_URI = process.env.MONGODB_URI;

// We redefine the schema here to keep the script self-contained and avoid Next.js imports
const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model("User", UserSchema);

async function seedAdmin() {
  if (!MONGODB_URI) {
    console.error("MONGODB_URI is not defined in .env.local");
    process.exit(1);
  }

  try {
    console.log("Connecting to database...");
    await mongoose.connect(MONGODB_URI);
    console.log("Connected.");

    const email = "chinmoydattapriom@gmail.com";
    const password = "$nuclearearth2.0$";

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log(`User with email ${email} already exists. Updating password just in case...`);
      const saltRounds = 10;
      existingUser.passwordHash = await bcrypt.hash(password, saltRounds);
      await existingUser.save();
      console.log("Password updated for existing admin user.");
    } else {
      console.log("Creating new admin user...");
      const saltRounds = 10;
      const passwordHash = await bcrypt.hash(password, saltRounds);

      await User.create({
        name: "Chinmoy Datta Priom",
        email: email,
        passwordHash,
      });
      console.log(`Admin user created with email: ${email}`);
    }
  } catch (error) {
    console.error("Error seeding database:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from database.");
  }
}

seedAdmin();
