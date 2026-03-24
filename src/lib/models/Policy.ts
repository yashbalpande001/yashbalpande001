import mongoose, { Schema, Document } from "mongoose";

export interface IPolicy extends Document {
  min_attendance: number;
  warning_level: number;
  min_fee_required: number;
  guest_validity_days: number;
  max_demo_classes: number;
  updated_by?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const PolicySchema: Schema = new Schema(
  {
    min_attendance: { type: Number, required: true, default: 75 },
    warning_level: { type: Number, required: true, default: 80 },
    min_fee_required: { type: Number, required: true, default: 80 },
    guest_validity_days: { type: Number, required: true, default: 7 },
    max_demo_classes: { type: Number, required: true, default: 3 },
    updated_by: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default mongoose.models.Policy || mongoose.model<IPolicy>("Policy", PolicySchema);
