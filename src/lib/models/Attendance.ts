import mongoose, { Schema, Document } from "mongoose";

export interface IAttendance extends Document {
  student_id: mongoose.Types.ObjectId;
  subject: string;
  date: Date;
  status: "PRESENT" | "ABSENT";
  is_valid: boolean; // Computed field based on fees/policies at the time of marking
  marked_by: mongoose.Types.ObjectId | "SYSTEM";
  createdAt: Date;
  updatedAt: Date;
}

const AttendanceSchema: Schema = new Schema(
  {
    student_id: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    subject: { type: String, required: true },
    date: { type: Date, required: true, default: Date.now },
    status: { type: String, enum: ["PRESENT", "ABSENT"], required: true },
    is_valid: { type: Boolean, required: true, default: true },
    marked_by: { type: Schema.Types.Mixed, required: true }, // Can be User ObjectId or "SYSTEM" string
  },
  { timestamps: true }
);

// Compound index to prevent duplicate attendance on the same day for a subject
AttendanceSchema.index({ student_id: 1, subject: 1, date: 1 }, { unique: true });

export default mongoose.models.Attendance || mongoose.model<IAttendance>("Attendance", AttendanceSchema);
