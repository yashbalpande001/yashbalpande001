import { NextResponse } from "next/server";
import connectDB from "@/lib/db/mongodb";
import User from "@/lib/models/User";
import bcrypt from "bcryptjs";

export async function GET() {
  try {
    await connectDB();
    
    // Check if an admin exists
    const adminExists = await User.findOne({ role: "ADMIN" });
    if (adminExists) {
      return NextResponse.json({ message: "Seed already executed" });
    }

    const hashedPassword = await bcrypt.hash("admin123", 10);
    const admin = await User.create({
      name: "Super Admin",
      email: "admin@college.edu",
      password_hash: hashedPassword,
      role: "ADMIN",
    });

    const facultyHashed = await bcrypt.hash("faculty123", 10);
    const faculty = await User.create({
      name: "John Doe",
      email: "faculty@college.edu",
      password_hash: facultyHashed,
      role: "FACULTY",
      department: "Computer Science",
    });

    return NextResponse.json({ success: true, message: "Seed successful. Log in with admin@college.edu / admin123" });
  } catch (error) {
    return NextResponse.json({ error: "Seeding failed" }, { status: 500 });
  }
}
