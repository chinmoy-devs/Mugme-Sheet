import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectToDatabase from "@/lib/db";
import { BankDetail } from "@/models/BankDetail";
import { encryptText } from "@/lib/encryption";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { bankName, accountName, accountNumber, routingNumber, branch, accountType, note } = await req.json();
    if (!bankName || !accountName || !accountNumber) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    await connectToDatabase();
    
    const record = await BankDetail.findOneAndUpdate(
      { _id: id, userId: (session.user as any).id },
      {
        bankName,
        accountName,
        encryptedAccountNumber: encryptText(accountNumber),
        encryptedRoutingNumber: routingNumber ? encryptText(routingNumber) : undefined,
        branch,
        accountType,
        note,
      },
      { returnDocument: 'after' }
    );

    if (!record) return NextResponse.json({ error: "Not found" }, { status: 404 });

    return NextResponse.json({ success: true, record });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectToDatabase();
    const record = await BankDetail.findOneAndDelete({ _id: id, userId: (session.user as any).id });
    if (!record) return NextResponse.json({ error: "Not found" }, { status: 404 });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
