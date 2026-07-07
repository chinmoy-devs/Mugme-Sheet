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

    const { isPublic } = await req.json();

    if (typeof isPublic !== 'boolean') {
      return NextResponse.json({ error: "isPublic must be a boolean" }, { status: 400 });
    }

    await connectToDatabase();
    
    // Ensure the note belongs to the user
    const note = await Note.findOneAndUpdate(
      { _id: id, userId: (session.user as any).id },
      { isPublic },
      { new: true }
    );
    
    if (!note) return NextResponse.json({ error: "Not found or not your note" }, { status: 404 });

    return NextResponse.json({ success: true, isPublic: note.isPublic });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
