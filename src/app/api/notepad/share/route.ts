import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectToDatabase from "@/lib/db";
import { User } from "@/models/User";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { email, action, permission = 'view', sharingMode, defaultPermission, status } = await req.json();
    if (!action) return NextResponse.json({ error: "Action is required" }, { status: 400 });

    await connectToDatabase();
    
    // Find the current user
    const user = await User.findById((session.user as any).id);
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // Initialize if it doesn't exist
    if (!user.sharedNotepadWith) user.sharedNotepadWith = [];
    if (!user.notepadAccessRequests) user.notepadAccessRequests = [];

    if (action === "updateSettings") {
      if (sharingMode) user.notepadSharingMode = sharingMode;
      if (defaultPermission) user.notepadDefaultPermission = defaultPermission;
    } else if (action === "respondRequest") {
      if (!email || !status) return NextResponse.json({ error: "Email and status are required" }, { status: 400 });
      const targetEmail = email.toLowerCase().trim();
      const reqIndex = user.notepadAccessRequests.findIndex((r: any) => r.email === targetEmail && r.status === 'pending');
      
      if (reqIndex > -1) {
        user.notepadAccessRequests[reqIndex].status = status;
        if (status === 'approved') {
          const existingShared = user.sharedNotepadWith.findIndex((e: any) => e.email === targetEmail);
          if (existingShared > -1) {
            user.sharedNotepadWith[existingShared].permission = permission;
          } else {
            user.sharedNotepadWith.push({ email: targetEmail, permission });
          }
        }
      }
    } else {
      if (!email) return NextResponse.json({ error: "Email is required for this action" }, { status: 400 });
      const targetEmail = email.toLowerCase().trim();
      
      if (action === "add") {
        const existingIndex = user.sharedNotepadWith.findIndex((e: any) => e.email === targetEmail);
        if (existingIndex > -1) {
          user.sharedNotepadWith[existingIndex].permission = permission;
        } else {
          user.sharedNotepadWith.push({ email: targetEmail, permission });
        }
      } else if (action === "remove") {
        user.sharedNotepadWith = user.sharedNotepadWith.filter((e: any) => e.email !== targetEmail);
      } else {
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
      }
    }

    user.markModified('sharedNotepadWith');
    user.markModified('notepadAccessRequests');

    await user.save();

    return NextResponse.json({ 
      success: true, 
      sharedNotepadWith: user.sharedNotepadWith, 
      notepadSharingMode: user.notepadSharingMode || 'restricted',
      notepadDefaultPermission: user.notepadDefaultPermission || 'view',
      notepadAccessRequests: user.notepadAccessRequests || [],
      userId: user._id 
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectToDatabase();
    
    const user = await User.findById((session.user as any).id);
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    return NextResponse.json({ 
      success: true, 
      sharedNotepadWith: user.sharedNotepadWith || [],
      notepadSharingMode: user.notepadSharingMode || 'restricted',
      notepadDefaultPermission: user.notepadDefaultPermission || 'view',
      notepadAccessRequests: user.notepadAccessRequests || [],
      userId: user._id
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
