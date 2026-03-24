import mongoose, { Schema, Document } from "mongoose";

export interface IAuditLog extends Document {
  user_id: mongoose.Types.ObjectId | "SYSTEM";
  action: string;
  details: string;
  createdAt: Date;
}

const AuditLogSchema: Schema = new Schema(
  {
    user_id: { type: Schema.Types.Mixed, required: true }, // ObjectId or "SYSTEM" string
    action: { type: String, required: true },
    details: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default mongoose.models.AuditLog || mongoose.model<IAuditLog>("AuditLog", AuditLogSchema);
