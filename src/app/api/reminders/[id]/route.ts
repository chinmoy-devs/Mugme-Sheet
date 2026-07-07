import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectToDatabase from "@/lib/db";
import { Reminder } from "@/models/Reminder";

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectToDatabase();
    const record = await Reminder.findOneAndDelete({ _id: id, userId: (session.user as any).id });
    if (!record) return NextResponse.json({ error: "Not found" }, { status: 404 });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    
    const setFields: any = {};
    if (body.status !== undefined) setFields.status = body.status;
    if (body.title !== undefined) setFields.title = body.title;
    if (body.description !== undefined) setFields.description = body.description;
    if (body.dueDate !== undefined) setFields.dueDate = body.dueDate;
    if (body.priority !== undefined) setFields.priority = body.priority;
    if (body.folderId !== undefined && body.folderId !== null) setFields.folderId = body.folderId;

    const updateQuery: any = {};
    if (Object.keys(setFields).length > 0) updateQuery.$set = setFields;
    
    if (body.folderId === null) {
      updateQuery.$unset = { folderId: "" };
    }

    if (Object.keys(updateQuery).length === 0) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

    await connectToDatabase();
    const record = await Reminder.findOneAndUpdate(
      { _id: id, userId: (session.user as any).id },
      updateQuery,
      { returnDocument: 'after' }
    );
    
    if (!record) return NextResponse.json({ error: "Not found" }, { status: 404 });

    return NextResponse.json({ success: true, record });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
