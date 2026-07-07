import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/db";
import { Due } from "@/models/Due";

export async function DELETE(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const params = await props.params;
    const { id } = params;
    await dbConnect();

    const record = await Due.findOneAndDelete({ _id: id, userId: (session.user as any).id });
    if (!record) return NextResponse.json({ error: "Not Found" }, { status: 404 });

    return NextResponse.json({ message: "Deleted successfully" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}

export async function PUT(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const params = await props.params;
    const { id } = params;
    const body = await req.json();
    await dbConnect();

    const record = await Due.findOneAndUpdate(
      { _id: id, userId: (session.user as any).id },
      { $set: body },
      { returnDocument: 'after' }
    );

    if (!record) return NextResponse.json({ error: "Not Found" }, { status: 404 });

    return NextResponse.json(record);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
