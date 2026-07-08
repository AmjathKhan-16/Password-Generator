import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true, name: true, email: true, image: true, twoFactorEnabled: true, createdAt: true } });
  return NextResponse.json({ user });
}

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const data = await request.json();
  const user = await prisma.user.update({ where: { id: session.user.id }, data: { name: data.name, image: data.image, twoFactorEnabled: data.twoFactorEnabled } });
  return NextResponse.json({ user });
}
