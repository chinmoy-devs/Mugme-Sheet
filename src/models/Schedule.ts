import mongoose, { Document, Model, Schema } from "mongoose";

export interface ISchedule extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  date: Date;
  startTime: string;
  endTime: string;
  location?: string;
  note?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ScheduleSchema = new Schema<ISchedule>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    date: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    location: { type: String },
    note: { type: String },
  },
  { timestamps: true }
);

export const Schedule: Model<ISchedule> = mongoose.models.Schedule || mongoose.model<ISchedule>("Schedule", ScheduleSchema);
