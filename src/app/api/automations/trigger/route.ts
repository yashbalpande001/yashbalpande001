import { NextResponse } from "next/server";
import connectDB from "@/lib/db/mongodb";
import Student from "@/lib/models/Student";
import CommunicationLog from "@/lib/models/CommunicationLog";
import Policy from "@/lib/models/Policy";

// Mock email service
const sendEmail = async (to: string, subject: string, body: string) => {
  console.log(`\n\n[EMAIL SENT] To: ${to}\nSubject: ${subject}\nBody: ${body}\n`);
};

export async function GET() {
  try {
    await connectDB();
    const students = await Student.find();
    let policy = await Policy.findOne().sort({ createdAt: -1 });
    if (!policy) policy = { min_attendance: 75, warning_level: 80 };

    const now = new Date();
    const fortyEightHoursAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);
    const fiveDaysAgo = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);

    let emailsSent = 0;

    for (const student of students) {
      // 1. Defaulter / Warning Alert Logic
      if (student.state === "DEFAULTER" || student.state === "ACTIVE") {
         // Simulating fetching prediction logic from DB/Memory, here just mocking rule trigger:
         // If they have DEFAULTER state, send CRITICAL alert.
         const alertType = student.state === "DEFAULTER" ? "CRITICAL_DEFAULTER" : "ATTENDANCE_WARNING";

         // Check rate limit: "Minimum gap between emails: 48 hours"
         const recentLog = await CommunicationLog.findOne({
           student_id: student._id,
           type: { $in: ["CRITICAL_DEFAULTER", "ATTENDANCE_WARNING"] },
           sent_at: { $gt: fortyEightHoursAgo }
         });

         if (!recentLog && student.state === "DEFAULTER") {
           await sendEmail(student.email, "URGENT: Defaulter Status Active", `Hi ${student.name},\nYou have fallen into the defaulter risk zone. Action required.`);
           await CommunicationLog.create({ student_id: student._id, type: "CRITICAL_DEFAULTER", channel: "EMAIL" });
           emailsSent++;
         }
      }

      // 2. Guest Engagement System
      // IF guest_user AND inactive_for_days > 5 -> send engagement
      if (student.state === "GUEST") {
         // Mock inactive days by checking updatedAt
         if (new Date(student.updatedAt) < fiveDaysAgo) {
            const recentGuestLog = await CommunicationLog.findOne({
               student_id: student._id,
               type: "GUEST_ENGAGEMENT",
               sent_at: { $gt: fiveDaysAgo } // send once every 5 days max
            });
            
            if (!recentGuestLog) {
               await sendEmail(student.email, "Are you interested in joining us?", `Hi ${student.name},\nWe noticed you haven't been active. Apply Now to gain full access to Virtual Classes!`);
               await CommunicationLog.create({ student_id: student._id, type: "GUEST_ENGAGEMENT", channel: "EMAIL" });
               emailsSent++;
            }
         }
      }
    }

    return NextResponse.json({ success: true, emailsTriggered: emailsSent });
  } catch (error) {
    console.error("Cron Error", error);
    return NextResponse.json({ error: "Automation failed" }, { status: 500 });
  }
}
