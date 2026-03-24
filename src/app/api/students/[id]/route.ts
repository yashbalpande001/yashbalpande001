import { NextResponse } from "next/server";
import connectDB from "@/lib/db/mongodb";
import Student from "@/lib/models/Student";
import Policy from "@/lib/models/Policy";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    const student = await Student.findById(id);
    if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });
    return NextResponse.json({ success: true, student });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch student" }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    const data = await req.json();
    
    // Check if fees changed to re-calculate state
    if (data.fees_paid !== undefined || data.fees_total !== undefined) {
      let policy = await Policy.findOne().sort({ createdAt: -1 });
      if (!policy) policy = { min_fee_required: 80 };
      
      const student = await Student.findById(id);
      if (student) {
        const total = data.fees_total ?? student.fees_total;
        const paid = data.fees_paid ?? student.fees_paid;
        
        // Only override state if it wasn't explicitly passed, or if we strictly enforce it
        if (!data.state) {
          if (total > 0 && (paid / total) * 100 >= policy.min_fee_required) {
             data.state = "ADMITTED";
          } else {
             data.state = "PROVISIONAL";
          }
        }
      }
    }

    // Assign registration number if newly admitted
    const currentStudent = await Student.findById(id);
    const resolvedState = data.state || currentStudent?.state;
    if ((resolvedState === "ADMITTED" || resolvedState === "ACTIVE") && !currentStudent?.registration_number && !data.registration_number) {
       data.registration_number = `REG-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    }

    const updatedStudent = await Student.findByIdAndUpdate(id, data, { new: true });
    if (!updatedStudent) return NextResponse.json({ error: "Student not found" }, { status: 404 });
    return NextResponse.json({ success: true, student: updatedStudent });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update student" }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    const deletedStudent = await Student.findByIdAndDelete(id);
    if (!deletedStudent) return NextResponse.json({ error: "Student not found" }, { status: 404 });
    return NextResponse.json({ success: true, message: "Student deleted" });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete student" }, { status: 500 });
  }
}
