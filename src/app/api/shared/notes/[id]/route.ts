import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectToDatabase from "@/lib/db";
import { Note } from "@/models/Note";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    await connectToDatabase();
    
    const note = await Note.findById(id).populate('userId', 'name');
    
    if (!note) {
      return NextResponse.json({ error: "Note not found" }, { status: 404 });
    }

    // Only allow access if the note is explicitly public
    if (!note.isPublic) {
      return NextResponse.json({ error: "Access Denied. This note is not public." }, { status: 403 });
    }

    return NextResponse.json({ success: true, note });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userEmail = session.user.email.toLowerCase();
    const { title, content, icon } = await req.json();

    await connectToDatabase();
    
    const note = await Note.findById(id).populate('userId');
    if (!note) return NextResponse.json({ error: "Note not found" }, { status: 404 });

    const owner = note.userId as any;
    const isOwner = owner.email.toLowerCase() === userEmail;
    
    let hasEditPermission = isOwner;
    
    if (!isOwner) {
      const sharedRecord = owner.sharedNotepadWith?.find((e: any) => e.email === userEmail);
      if (sharedRecord && sharedRecord.permission === 'edit') {
        hasEditPermission = true;
      }
    }

    if (!hasEditPermission) {
      return NextResponse.json({ error: "Access Denied. You do not have permission to edit this note." }, { status: 403 });
    }

    note.title = title !== undefined ? title : note.title;
    note.content = content !== undefined ? content : note.content;
    if (icon !== undefined) note.icon = icon;
    
    await note.save();

    return NextResponse.json({ success: true, note });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

