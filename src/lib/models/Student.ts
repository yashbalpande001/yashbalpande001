import mongoose, { Schema, Document } from "mongoose";

export type StudentState = "GUEST" | "PROVISIONAL" | "ADMITTED" | "ACTIVE" | "DEFAULTER" | "RESTRICTED";

export interface IStudent extends Document {
  student_id: string; // The physical or guest ID
  registration_number?: string; // Globally unique for ADMITTED students
  name: string;
  email: string;
  phone?: string;
  fees_total: number;
  fees_paid: number;
  state: StudentState;
  department: string;
  batch: string;
  engagement_score?: number;
  createdAt: Date;
  updatedAt: Date;
}

const StudentSchema: Schema = new Schema(
  {
    student_id: { type: String, required: true, unique: true },
    registration_number: { type: String, unique: true, sparse: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String },
    fees_total: { type: Number, required: true, default: 0 },
    fees_paid: { type: Number, required: true, default: 0 },
    state: {
      type: String,
      enum: ["GUEST", "PROVISIONAL", "ADMITTED", "ACTIVE", "DEFAULTER", "RESTRICTED"],
      default: "PROVISIONAL",
      required: true,
    },
    department: { type: String, required: true },
    batch: { type: String, required: true },
    engagement_score: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.Student || mongoose.model<IStudent>("Student", StudentSchema);
