import { NextResponse } from "next/server";
import connectDB from "@/lib/db/mongodb";
import User from "@/lib/models/User";
import Student from "@/lib/models/Student";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";
import { signToken, setSessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  let reqIdentifier = "demo@mock.edu";
  let reqRole = "STUDENT";

  try {
    const body = await req.json();
    reqIdentifier = body.identifier;
    reqRole = body.role;
    const password = body.password;

    if (!reqIdentifier || !password || !reqRole) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    await connectDB();

    let userAccount = null;
    let userId = null;
    let name = "";

    if (reqRole === "STUDENT") {
      // Find by either email or registration_number
      const student = await Student.findOne({ 
        $or: [{ email: reqIdentifier }, { registration_number: reqIdentifier }] 
      });
      
      if (!student) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }

      // Dual Control Logic
      if ((student.state === "ADMITTED" || student.state === "ACTIVE") && reqIdentifier.includes("@")) {
         return NextResponse.json({ error: "Admitted students must login using Registration Number." }, { status: 403 });
      }
      if (student.state === "GUEST" && !reqIdentifier.includes("@")) {
         return NextResponse.json({ error: "Guest users must login using Email." }, { status: 403 });
      }

      userAccount = student;
      userId = student._id.toString();
      name = student.name;
    } else {
      const user = await User.findOne({ email: reqIdentifier, role: reqRole });
      if (!user) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }
      
      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }
      userAccount = user;
      userId = user._id.toString();
      name = user.name;
    }

    const payload = {
      id: userId,
      role: reqRole,
      email: userAccount.email,
      name: name,
    };

    const token = await signToken(payload);
    const response = NextResponse.json({ success: true, user: payload });
    response.cookies.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24, // 1 day
      path: "/",
    });

    return response;
  } catch (error: any) {
    if (error.name === 'MongoServerSelectionError' || error.message.includes('connect')) {
       // Mock Demo Fallback
       const mockPayload = { id: "mock-123", role: reqRole, email: reqIdentifier, name: "Demo User" };
       const DevToken = await new SignJWT(mockPayload).setProtectedHeader({ alg: "HS256" }).setExpirationTime("1d").sign(new TextEncoder().encode(process.env.JWT_SECRET || "default_secret"));
       const resp = NextResponse.json({ success: true, message: "Logged in via Mock Mode (No Local Database Detected)", user: mockPayload });
       resp.cookies.set("auth_token", DevToken, { httpOnly: true, path: "/" });
       return resp;
    }
    console.error("Login Error:", error); // Keep original console.error
    return NextResponse.json({ error: "Server Error during login" }, { status: 500 });
  }
}
