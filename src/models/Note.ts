import mongoose, { Document, Model, Schema } from "mongoose";

export interface INote extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  content: string;
  icon: string;
  isPublic: boolean;
  sharedWith: string[];
  createdAt: Date;
  updatedAt: Date;
}

const NoteSchema = new Schema<INote>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, default: "Untitled Note" },
    content: { type: String, default: "" },
    icon: { type: String, default: "📄" },
    isPublic: { type: Boolean, default: false },
    sharedWith: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const Note: Model<INote> = mongoose.models.Note || mongoose.model<INote>("Note", NoteSchema);
