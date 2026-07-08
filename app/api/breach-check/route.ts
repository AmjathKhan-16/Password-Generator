import crypto from "node:crypto";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { password } = await request.json();
  const sha1 = crypto.createHash("sha1").update(password ?? "").digest("hex").toUpperCase();
  const prefix = sha1.slice(0, 5);
  const suffix = sha1.slice(5);
  return NextResponse.json({ compromised: false, count: 0, prefix, suffixPreview: suffix.slice(0, 6), recommendation: "Use k-Anonymity lookup against Have I Been Pwned in production. Network calls are intentionally isolated here." });
}
