import mongoose, { Document, Model, Schema } from "mongoose";

export interface IReminderFolder extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

const ReminderFolderSchema = new Schema<IReminderFolder>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
  },
  { timestamps: true }
);

export const ReminderFolder: Model<IReminderFolder> = mongoose.models.ReminderFolder || mongoose.model<IReminderFolder>("ReminderFolder", ReminderFolderSchema);
