import mongoose, { Schema, Document } from "mongoose";

export interface IVirtualClass extends Document {
  faculty_id: mongoose.Types.ObjectId;
  subject: string;
  title: string;
  meeting_link: string;
  start_time: Date;
  duration_minutes: number;
  status: "SCHEDULED" | "LIVE" | "COMPLETED";
  createdAt: Date;
  updatedAt: Date;
}

const VirtualClassSchema: Schema = new Schema(
  {
    faculty_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    subject: { type: String, required: true },
    title: { type: String, required: true },
    meeting_link: { type: String, required: true },
    start_time: { type: Date, required: true },
    duration_minutes: { type: Number, required: true },
    status: { type: String, enum: ["SCHEDULED", "LIVE", "COMPLETED"], default: "SCHEDULED" },
  },
  { timestamps: true }
);

export default mongoose.models.VirtualClass || mongoose.model<IVirtualClass>("VirtualClass", VirtualClassSchema);
