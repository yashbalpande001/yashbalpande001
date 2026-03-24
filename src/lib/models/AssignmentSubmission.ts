import mongoose, { Schema, Document } from "mongoose";

export interface IAssignmentSubmission extends Document {
  assignment_id: mongoose.Types.ObjectId;
  student_id: mongoose.Types.ObjectId;
  status: "PENDING" | "SUBMITTED" | "LATE";
  marks?: number;
  submitted_at?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AssignmentSubmissionSchema: Schema = new Schema(
  {
    assignment_id: { type: Schema.Types.ObjectId, ref: "Assignment", required: true },
    student_id: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    status: { type: String, enum: ["PENDING", "SUBMITTED", "LATE"], default: "PENDING" },
    marks: { type: Number },
    submitted_at: { type: Date },
  },
  { timestamps: true }
);

AssignmentSubmissionSchema.index({ assignment_id: 1, student_id: 1 }, { unique: true });

export default mongoose.models.AssignmentSubmission || mongoose.model<IAssignmentSubmission>("AssignmentSubmission", AssignmentSubmissionSchema);
