import { NextResponse } from "next/server";
import connectDB from "@/lib/db/mongodb";
import Policy from "@/lib/models/Policy";

export async function GET() {
  try {
    await connectDB();
    let policy = await Policy.findOne().sort({ createdAt: -1 });
    
    // Create default policy if none exists
    if (!policy) {
      policy = await Policy.create({});
    }

    return NextResponse.json({ success: true, policy });
  } catch (error: any) {
    if (error.name === 'MongoServerSelectionError' || (error.message && error.message.includes('connect'))) {
      return NextResponse.json({ success: true, policy: { min_fee_required: 80 }, mock: true });
    }
    return NextResponse.json({ error: "Failed to fetch policies" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    await connectDB();
    const data = await req.json();

    // Find the existing policy or create a new one to keep a single active record
    // Alternatively, we can just update the first one found
    let policy = await Policy.findOne().sort({ createdAt: -1 });

    if (policy) {
      policy = await Policy.findByIdAndUpdate(policy._id, data, { new: true });
    } else {
      policy = await Policy.create(data);
    }

    return NextResponse.json({ success: true, policy });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update policies" }, { status: 500 });
  }
}
