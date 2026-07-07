import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectToDatabase from "@/lib/db";
import { Reminder } from "@/models/Reminder";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectToDatabase();
    // Pending first, then sorted by due date
    const records = await Reminder.find({ userId: (session.user as any).id }).sort({ status: -1, dueDate: 1 });
    
    return NextResponse.json(records);
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { title, description, dueDate, priority, folderId } = await req.json();
    if (!title || !dueDate) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    await connectToDatabase();
    const record = await Reminder.create({
      userId: (session.user as any).id,
      title,
      description,
      dueDate,
      priority: priority || "medium",
      status: "pending",
      folderId: folderId || undefined,
    });

    return NextResponse.json({ success: true, record });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
