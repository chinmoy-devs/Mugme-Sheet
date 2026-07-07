import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectToDatabase from "@/lib/db";
import { Note } from "@/models/Note";
import { User } from "@/models/User";

export async function GET(req: Request, { params }: { params: Promise<{ userId: string }> }) {
  try {
    const { userId } = await params;
    const { searchParams } = new URL(req.url);
    const guestEmail = searchParams.get('guestEmail')?.toLowerCase();
    
    const session = await getServerSession(authOptions);
    const userEmail = session?.user?.email?.toLowerCase() || guestEmail || null;

    await connectToDatabase();
    
    // Find the owner of the notepad
    const owner = await User.findById(userId);
    if (!owner) {
      return NextResponse.json({ error: "Owner not found" }, { status: 404 });
    }

    const isOwner = userEmail ? owner.email.toLowerCase().trim() === userEmail.trim() : false;
    const sharedRecord = userEmail ? owner.sharedNotepadWith?.find((e: any) => e.email?.toLowerCase().trim() === userEmail.trim()) : null;
    const isSharedWithUser = !!sharedRecord;

    const sharingMode = owner.notepadSharingMode || 'restricted';
    const defaultPermission = owner.notepadDefaultPermission || 'view';

    let permissionLevel = 'view';
    let hasAccess = false;

    if (isOwner) {
      hasAccess = true;
      permissionLevel = 'edit';
    } else if (sharingMode === 'anyone_with_link') {
      hasAccess = true;
      permissionLevel = sharedRecord?.permission || defaultPermission;
    } else if (isSharedWithUser) {
      hasAccess = true;
      permissionLevel = sharedRecord.permission;
    }

    if (!hasAccess) {
      const pendingRequest = owner.notepadAccessRequests?.find((r: any) => r.email === userEmail && r.status === 'pending');
      return NextResponse.json({ 
        error: "Access Denied. This notepad is restricted.",
        userEmail: userEmail,
        status: "restricted",
        pendingRequest: !!pendingRequest
      }, { status: 403 });
    }

    // Fetch all notes belonging to the owner
    const notes = await Note.find({ userId }).sort({ updatedAt: -1 });

    return NextResponse.json({ success: true, notes, ownerName: owner.name, permission: permissionLevel });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
