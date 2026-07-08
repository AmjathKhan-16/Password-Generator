import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { password } = await request.json();
  if (!password || password.length < 8) return NextResponse.json({ error: "Use at least 8 characters" }, { status: 400 });
  await prisma.user.update({ where: { id: session.user.id }, data: { passwordHash: await bcrypt.hash(password, 12) } });
  await prisma.notification.create({ data: { userId: session.user.id, type: "PASSWORD_CHANGED", title: "Password changed", body: "Your account password was changed." } });
  return NextResponse.json({ message: "Password changed" });
}
