import mongoose, { Schema, Document } from "mongoose";

export interface ICommunicationLog extends Document {
  student_id: mongoose.Types.ObjectId;
  type: "ATTENDANCE_WARNING" | "CRITICAL_DEFAULTER" | "ASSIGNMENT_REMINDER" | "FEE_REMINDER" | "GUEST_ENGAGEMENT";
  channel: "EMAIL" | "IN_APP" | "SMS";
  sent_at: Date;
}

const CommunicationLogSchema: Schema = new Schema(
  {
    student_id: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    type: { 
      type: String, 
      enum: ["ATTENDANCE_WARNING", "CRITICAL_DEFAULTER", "ASSIGNMENT_REMINDER", "FEE_REMINDER", "GUEST_ENGAGEMENT"],
      required: true 
    },
    channel: { type: String, enum: ["EMAIL", "IN_APP", "SMS"], required: true },
    sent_at: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

export default mongoose.models.CommunicationLog || mongoose.model<ICommunicationLog>("CommunicationLog", CommunicationLogSchema);
