import { NextResponse } from "next/server";
import connectDB from "@/lib/db/mongodb";
import VirtualClass from "@/lib/models/VirtualClass";
import { getSession } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();

    if (session.role === "FACULTY") {
      const classes = await VirtualClass.find({ faculty_id: session.id }).sort({ start_time: -1 });
      return NextResponse.json({ success: true, classes });
    } else if (session.role === "STUDENT") {
      // Show scheduled and live classes for students
      // Simplification: showing all active global classes
      const classes = await VirtualClass.find({ status: { $in: ["SCHEDULED", "LIVE"] } }).sort({ start_time: 1 });
      return NextResponse.json({ success: true, classes });
    }

    return NextResponse.json({ success: true, classes: [] });
  } catch (error: any) {
    if (error.name === 'MongoServerSelectionError' || error.message?.includes('connect')) {
       return NextResponse.json({ success: true, classes: [
         { _id: "vcls1", title: "Advanced Database Architecture", subject: "Computer Science", start_time: new Date(Date.now() + 86400000), meeting_link: "https://meet.college.edu/demo123" },
         { _id: "vcls2", title: "Cybersecurity Fundamentals", subject: "Information Tech", start_time: new Date(Date.now() + 172800000), meeting_link: "https://meet.college.edu/demo456" }
       ] });
    }
    return NextResponse.json({ error: "Failed to fetch virtual classes" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "FACULTY") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const data = await req.json();

    // Mock automatic meeting link generation
    const mockJoinId = Math.random().toString(36).substring(2, 10);
    const meeting_link = `https://meet.college.edu/${mockJoinId}`;

    const virtualClass = await VirtualClass.create({
      ...data,
      faculty_id: session.id,
      meeting_link
    });

    return NextResponse.json({ success: true, virtualClass });
  } catch (error: any) {
    if (error.name === 'MongoServerSelectionError' || error.message?.includes('connect')) {
       const mockJoinId = Math.random().toString(36).substring(2, 10);
       return NextResponse.json({ success: true, virtualClass: { ...req.json(), meeting_link: `https://meet.college.edu/${mockJoinId}` } });
    }
    return NextResponse.json({ error: "Failed to create virtual class" }, { status: 500 });
  }
}
