import mongoose, { Document, Model, Schema } from "mongoose";

export interface IReminder extends Document {
  userId: mongoose.Types.ObjectId;
  folderId?: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  dueDate: Date;
  priority: "low" | "medium" | "high";
  status: "pending" | "completed";
  createdAt: Date;
  updatedAt: Date;
}

const ReminderSchema = new Schema<IReminder>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    folderId: { type: Schema.Types.ObjectId, ref: "ReminderFolder" },
    title: { type: String, required: true },
    description: { type: String },
    dueDate: { type: Date, required: true },
    priority: { type: String, enum: ["low", "medium", "high"], default: "medium" },
    status: { type: String, enum: ["pending", "completed"], default: "pending" },
  },
  { timestamps: true }
);

export const Reminder: Model<IReminder> = mongoose.models.Reminder || mongoose.model<IReminder>("Reminder", ReminderSchema);
