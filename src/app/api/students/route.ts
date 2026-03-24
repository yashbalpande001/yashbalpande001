import { NextResponse } from "next/server";
import connectDB from "@/lib/db/mongodb";
import Student from "@/lib/models/Student";
import Policy from "@/lib/models/Policy";

export async function GET(req: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const department = searchParams.get("department");
    const state = searchParams.get("state");

    const query: any = {};
    if (department) query.department = department;
    if (state) query.state = state;

    const students = await Student.find(query).sort({ name: 1 });
    return NextResponse.json({ success: true, students });
  } catch (error: any) {
    if (error.name === 'MongoServerSelectionError' || (error.message && error.message.includes('connect'))) {
      return NextResponse.json({ success: true, students: [], mock: true });
    }
    return NextResponse.json({ error: "Failed to fetch students" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const data = await req.json();
    
    // Determine state based on fees_paid and default policy
    let policy = await Policy.findOne().sort({ createdAt: -1 });
    if (!policy) policy = { min_fee_required: 80 }; // fallback
    
    if (!data.state) {
      if (data.fees_total > 0 && (data.fees_paid / data.fees_total) * 100 >= policy.min_fee_required) {
        data.state = "ADMITTED";
      } else {
        data.state = "PROVISIONAL";
      }
    }

    if ((data.state === "ADMITTED" || data.state === "ACTIVE") && !data.registration_number) {
       data.registration_number = `REG-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    }

    const student = await Student.create(data);
    return NextResponse.json({ success: true, student }, { status: 201 });
  } catch (error: any) {
    if (error.code === 11000) {
      return NextResponse.json({ error: "Student ID or Email already exists" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to create student" }, { status: 500 });
  }
}
