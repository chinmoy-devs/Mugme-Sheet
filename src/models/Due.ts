import mongoose, { Document, Model, Schema } from "mongoose";

export interface IDue extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  amount: number;
  currency: "BDT" | "USD" | "EUR";
  description?: string;
  dueDate: Date;
  possibleCompleteDate: Date;
  type: "payable" | "receivable";
  status: "pending" | "completed";
  createdAt: Date;
  updatedAt: Date;
}

const DueSchema = new Schema<IDue>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    amount: { type: Number, required: true, default: 0 },
    currency: { type: String, enum: ["BDT", "USD", "EUR"], default: "BDT" },
    description: { type: String },
    dueDate: { type: Date, required: true },
    possibleCompleteDate: { type: Date, required: true },
    type: { type: String, enum: ["payable", "receivable"], required: true },
    status: { type: String, enum: ["pending", "completed"], default: "pending" },
  },
  { timestamps: true }
);

export const Due: Model<IDue> = mongoose.models.Due || mongoose.model<IDue>("Due", DueSchema);
