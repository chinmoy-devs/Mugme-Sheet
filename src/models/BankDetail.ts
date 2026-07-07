import mongoose, { Document, Model, Schema } from "mongoose";

export interface IBankDetail extends Document {
  userId: mongoose.Types.ObjectId;
  bankName: string;
  accountName: string;
  encryptedAccountNumber: string;
  encryptedRoutingNumber?: string;
  branch?: string;
  accountType?: string;
  note?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BankDetailSchema = new Schema<IBankDetail>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    bankName: { type: String, required: true },
    accountName: { type: String, required: true },
    encryptedAccountNumber: { type: String, required: true },
    encryptedRoutingNumber: { type: String },
    branch: { type: String },
    accountType: { type: String },
    note: { type: String },
  },
  { timestamps: true }
);

export const BankDetail: Model<IBankDetail> = mongoose.models.BankDetail || mongoose.model<IBankDetail>("BankDetail", BankDetailSchema);
