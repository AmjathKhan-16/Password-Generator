import { NextResponse } from "next/server";
import { generatePassphrase, generatePassword, analyzePassword } from "@/lib/password-health";
import { generatorSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const parsed = generatorSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const password = parsed.data.memorable ? generatePassphrase() : generatePassword(parsed.data);
  return NextResponse.json({ password, health: analyzePassword(password) });
}
