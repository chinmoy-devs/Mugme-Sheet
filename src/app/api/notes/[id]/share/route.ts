import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectToDatabase from "@/lib/db";
import { Note } from "@/models/Note";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { email, action } = await req.json(); // action: "add" or "remove"
    if (!email || !action) return NextResponse.json({ error: "Email and action are required" }, { status: 400 });

    const targetEmail = email.toLowerCase().trim();

    await connectToDatabase();
    
    // Ensure the note belongs to the user
    const note = await Note.findOne({ _id: id, userId: (session.user as any).id });
    if (!note) return NextResponse.json({ error: "Not found or not your note" }, { status: 404 });

    if (action === "add") {
      if (!note.sharedWith.includes(targetEmail)) {
        note.sharedWith.push(targetEmail);
      }
    } else if (action === "remove") {
      note.sharedWith = note.sharedWith.filter((e: string) => e !== targetEmail);
    } else {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    await note.save();

    return NextResponse.json({ success: true, sharedWith: note.sharedWith });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
