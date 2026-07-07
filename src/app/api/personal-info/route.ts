import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectToDatabase from "@/lib/db";
import { PersonalInfo } from "@/models/PersonalInfo";
import { encryptText, decryptText } from "@/lib/encryption";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectToDatabase();
    const records = await PersonalInfo.find({ userId: (session.user as any).id }).sort({ createdAt: -1 });
    
    const decryptedRecords = records.map((record) => {
      const doc = record.toObject();
      return {
        ...doc,
        value: decryptText(doc.encryptedValue),
      };
    });

    return NextResponse.json(decryptedRecords);
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { title, type, value, note } = await req.json();
    if (!title || !type || !value) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

    await connectToDatabase();
    const encryptedValue = encryptText(value);
    
    const record = await PersonalInfo.create({
      userId: (session.user as any).id,
      title,
      type,
      encryptedValue,
      note,
    });

    return NextResponse.json({ success: true, record });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
