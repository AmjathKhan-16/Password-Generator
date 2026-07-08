import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const { email } = await request.json();
  const user = await prisma.user.findUnique({ where: { email: String(email).toLowerCase() } });
  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    await prisma.passwordResetToken.create({ data: { userId: user.id, tokenHash: crypto.createHash("sha256").update(token).digest("hex"), expiresAt: new Date(Date.now() + 1000 * 60 * 30) } });
    await prisma.notification.create({ data: { userId: user.id, type: "RESET_PASSWORD", title: "Reset password", body: "Password reset email queued." } });
  }
  return NextResponse.json({ message: "If the email exists, reset instructions were queued." });
}
