import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validators";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const limited = rateLimit(`register:${request.headers.get("x-forwarded-for") ?? "local"}`, 5, 60_000);
  if (!limited.ok) return NextResponse.json({ error: "Too many registration attempts" }, { status: 429 });
  const parsed = registerSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const email = parsed.data.email.toLowerCase();
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return NextResponse.json({ error: "Email already registered" }, { status: 409 });
  const user = await prisma.user.create({ data: { name: parsed.data.name, email, passwordHash: await bcrypt.hash(parsed.data.password, 12), notifications: { create: { type: "EMAIL_VERIFICATION", title: "Verify email", body: "Email verification notification queued." } } } });
  await prisma.securityAuditLog.create({ data: { userId: user.id, event: "USER_REGISTERED" } });
  return NextResponse.json({ message: "Account created. Email verification notification queued." }, { status: 201 });
}