import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectToDatabase from "@/lib/db";
import { User } from "@/models/User";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const { ownerId, message, email } = await req.json();

    const requesterEmail = session?.user?.email?.toLowerCase() || email?.toLowerCase();

    if (!requesterEmail) {
      return NextResponse.json({ error: "Email address is required" }, { status: 400 });
    }

    if (!ownerId) {
      return NextResponse.json({ error: "Owner ID is required" }, { status: 400 });
    }

    await connectToDatabase();
    
    const owner = await User.findById(ownerId);
    if (!owner) {
      return NextResponse.json({ error: "Owner not found" }, { status: 404 });
    }

    if (!owner.notepadAccessRequests) {
      owner.notepadAccessRequests = [];
    }

    const existingIndex = owner.notepadAccessRequests.findIndex(
      (r: any) => r.email === requesterEmail && r.status === 'pending'
    );

    if (existingIndex !== -1) {
      return NextResponse.json({ success: true, message: "Request already pending" });
    }

    owner.notepadAccessRequests.push({
      email: requesterEmail,
      message: message || "",
      status: 'pending',
      createdAt: new Date()
    });

    owner.markModified('notepadAccessRequests');

    await owner.save();

    return NextResponse.json({ success: true, message: "Access request sent successfully" });
  } catch (error) {
    console.error("Access request error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
