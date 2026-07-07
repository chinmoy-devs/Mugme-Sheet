import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectToDatabase from "@/lib/db";
import { Transaction } from "@/models/Transaction";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectToDatabase();
    const records = await Transaction.find({ userId: (session.user as any).id }).sort({ date: -1, createdAt: -1 });
    
    return NextResponse.json(records);
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { type, amount, category, paymentMethod, date, note } = await req.json();
    if (!type || !amount || !category || !paymentMethod || !date) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    await connectToDatabase();
    const record = await Transaction.create({
      userId: (session.user as any).id,
      type,
      amount,
      category,
      paymentMethod,
      date,
      note,
    });

    return NextResponse.json({ success: true, record });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
