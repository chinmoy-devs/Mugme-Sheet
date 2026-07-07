import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/db";
import { Due } from "@/models/Due";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await dbConnect();
    const records = await Due.find({ userId: (session.user as any).id }).sort({ status: -1, dueDate: 1 });
    return NextResponse.json(records);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    await dbConnect();

    const record = await Due.create({
      userId: (session.user as any).id,
      title: body.title,
      amount: Number(body.amount) || 0,
      currency: body.currency || "BDT",
      description: body.description,
      dueDate: new Date(body.dueDate),
      possibleCompleteDate: new Date(body.possibleCompleteDate),
      type: body.type || "payable",
      status: body.status || "pending",
    });

    return NextResponse.json(record, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
