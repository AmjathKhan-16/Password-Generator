import { NextResponse } from "next/server";
import { analyzePassword } from "@/lib/password-health";

export async function POST(request: Request) {
  const { password, existing = [] } = await request.json();
  return NextResponse.json(analyzePassword(password ?? "", existing));
}
