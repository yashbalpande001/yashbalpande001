import mongoose, { Schema, Document } from "mongoose";

export interface IAssignment extends Document {
  faculty_id: mongoose.Types.ObjectId;
  subject: string;
  title: string;
  description?: string;
  deadline: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AssignmentSchema: Schema = new Schema(
  {
    faculty_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    subject: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String },
    deadline: { type: Date, required: true },
  },
  { timestamps: true }
);

export default mongoose.models.Assignment || mongoose.model<IAssignment>("Assignment", AssignmentSchema);
