import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectToDatabase from "@/lib/db";
import { BankDetail } from "@/models/BankDetail";
import { encryptText, decryptText, maskSensitiveValue } from "@/lib/encryption";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectToDatabase();
    const records = await BankDetail.find({ userId: (session.user as any).id }).sort({ createdAt: -1 });
    
    const decryptedRecords = records.map((record) => {
      const doc = record.toObject();
      const rawAccountNumber = decryptText(doc.encryptedAccountNumber);
      const rawRoutingNumber = doc.encryptedRoutingNumber ? decryptText(doc.encryptedRoutingNumber) : "";
      
      return {
        ...doc,
        accountNumber: rawAccountNumber,
        routingNumber: rawRoutingNumber,
        _rawAccountLength: rawAccountNumber.length,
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

    const { bankName, accountName, accountNumber, routingNumber, branch, accountType, note } = await req.json();
    if (!bankName || !accountName || !accountNumber) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    await connectToDatabase();
    
    const record = await BankDetail.create({
      userId: (session.user as any).id,
      bankName,
      accountName,
      encryptedAccountNumber: encryptText(accountNumber),
      encryptedRoutingNumber: routingNumber ? encryptText(routingNumber) : undefined,
      branch,
      accountType,
      note,
    });

    return NextResponse.json({ success: true, record });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
