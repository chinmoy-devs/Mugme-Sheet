import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectToDatabase from "@/lib/db";
import { ReminderFolder } from "@/models/ReminderFolder";
import { Reminder } from "@/models/Reminder";

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectToDatabase();
    const folder = await ReminderFolder.findOneAndDelete({ _id: id, userId: (session.user as any).id });
    if (!folder) return NextResponse.json({ error: "Not found" }, { status: 404 });

    // Also remove the folder reference from any reminders inside it
    await Reminder.updateMany({ folderId: id, userId: (session.user as any).id }, { $unset: { folderId: "" } });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
