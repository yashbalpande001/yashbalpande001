import mongoose, { Schema, Document } from "mongoose";

export interface IAlert extends Document {
  user_id: mongoose.Types.ObjectId;
  target_student_id?: mongoose.Types.ObjectId;
  message: string;
  type: "WARNING" | "CRITICAL" | "FEE_DUE" | "SYSTEM_INFO";
  read_status: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AlertSchema: Schema = new Schema(
  {
    user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    target_student_id: { type: Schema.Types.ObjectId, ref: "Student" },
    message: { type: String, required: true },
    type: { type: String, enum: ["WARNING", "CRITICAL", "FEE_DUE", "SYSTEM_INFO"], required: true },
    read_status: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.models.Alert || mongoose.model<IAlert>("Alert", AlertSchema);
