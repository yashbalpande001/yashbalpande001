import { NextResponse } from "next/server";
import connectDB from "@/lib/db/mongodb";
import Assignment from "@/lib/models/Assignment";
import AssignmentSubmission from "@/lib/models/AssignmentSubmission";
import { getSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "STUDENT") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const { assignment_id } = await req.json();

    const assignment = await Assignment.findById(assignment_id);
    if (!assignment) return NextResponse.json({ error: "Assignment not found" }, { status: 404 });

    const isLate = new Date() > new Date(assignment.deadline);
    const finalMarks = isLate ? 50 : 100; // Mock logic: 100 marks full, 50 if late

    const submission = await AssignmentSubmission.findOneAndUpdate(
       { assignment_id, student_id: session.id },
       { status: isLate ? "LATE" : "SUBMITTED", marks: finalMarks, submitted_at: new Date() },
       { new: true }
    );

    return NextResponse.json({ success: true, submission });
  } catch (error) {
    return NextResponse.json({ error: "Failed to submit assignment" }, { status: 500 });
  }
}
