import { NextResponse } from "next/server";
import connectDB from "@/lib/db/mongodb";
import Attendance from "@/lib/models/Attendance";
import Student from "@/lib/models/Student";
import Policy from "@/lib/models/Policy";
import { getSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || (session.role !== "ADMIN" && session.role !== "FACULTY")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const { subject, date, attendanceData } = await req.json();
    // attendanceData is an array of { student_id, status: 'PRESENT' | 'ABSENT' }

    if (!subject || !date || !attendanceData || !Array.isArray(attendanceData)) {
      return NextResponse.json({ error: "Invalid data format" }, { status: 400 });
    }

    let policy = await Policy.findOne().sort({ createdAt: -1 });
    if (!policy) policy = { min_fee_required: 80 };

    const recordsToInsert = [];

    for (const record of attendanceData) {
      const student = await Student.findById(record.student_id);
      if (!student) continue;

      let isValid = true;
      const feePercentage = student.fees_total > 0 ? (student.fees_paid / student.fees_total) * 100 : 0;
      
      // Implement Fee-Integrated Access Control Rule
      if (feePercentage < policy.min_fee_required) {
        isValid = false; 
      }

      // Guest attendance is stored but considered invalid for % calculation
      if (student.state === "GUEST") {
        isValid = false;
      }
      
      // Restricted students cannot mark attendance (or it's always invalid/absent)
      if (student.state === "RESTRICTED") {
        isValid = false;
      }

      recordsToInsert.push({
        student_id: student._id,
        subject,
        date: new Date(date),
        status: record.status,
        is_valid: isValid,
        marked_by: session.id,
      });
    }

    // Insert or update attendance using bulk operations
    const bulkOps = recordsToInsert.map((record) => ({
      updateOne: {
        filter: { student_id: record.student_id, subject: record.subject, date: record.date },
        update: { $set: record },
        upsert: true,
      },
    }));

    if (bulkOps.length > 0) {
      await Attendance.bulkWrite(bulkOps);
    }

    // Note: We should log to AuditLog here asynchronously.
    
    return NextResponse.json({ success: true, count: recordsToInsert.length });
  } catch (error) {
    console.error("Bulk Attendance Error:", error);
    return NextResponse.json({ error: "Failed to mark attendance" }, { status: 500 });
  }
}
