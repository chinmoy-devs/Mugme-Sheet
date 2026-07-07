import mongoose, { Document, Model, Schema } from "mongoose";

export interface IPersonalInfo extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  type: string; // e.g. NID, Passport, Tax, Account, Other
  encryptedValue: string;
  note?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PersonalInfoSchema = new Schema<IPersonalInfo>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    type: { type: String, required: true },
    encryptedValue: { type: String, required: true },
    note: { type: String },
  },
  { timestamps: true }
);

export const PersonalInfo: Model<IPersonalInfo> = mongoose.models.PersonalInfo || mongoose.model<IPersonalInfo>("PersonalInfo", PersonalInfoSchema);
