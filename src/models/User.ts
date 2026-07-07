import mongoose, { Document, Model, Schema } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  sharedNotepadWith: { email: string; permission: 'view' | 'edit' }[];
  notepadSharingMode: 'restricted' | 'anyone_with_link';
  notepadDefaultPermission: 'view' | 'edit';
  notepadAccessRequests: { email: string; message: string; status: 'pending' | 'approved' | 'rejected'; createdAt: Date }[];
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    sharedNotepadWith: [
      {
        email: { type: String, lowercase: true, trim: true, required: true },
        permission: { type: String, enum: ['view', 'edit'], default: 'view' }
      }
    ],
    notepadSharingMode: { type: String, enum: ['restricted', 'anyone_with_link'], default: 'restricted' },
    notepadDefaultPermission: { type: String, enum: ['view', 'edit'], default: 'view' },
    notepadAccessRequests: [
      {
        email: { type: String, required: true },
        message: { type: String, default: "" },
        status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
        createdAt: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

export const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
