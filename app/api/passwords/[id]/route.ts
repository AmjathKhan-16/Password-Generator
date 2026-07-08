import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { encryptSecret } from "@/lib/crypto";
import { analyzePassword } from "@/lib/password-health";
import { passwordEntrySchema } from "@/lib/validators";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const parsed = passwordEntrySchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const encrypted = encryptSecret(parsed.data.password);
  const health = analyzePassword(parsed.data.password);
  const item = await prisma.passwordEntry.update({ where: { id, userId: session.user.id }, data: { websiteName: parsed.data.websiteName, websiteUrl: parsed.data.websiteUrl || null, username: parsed.data.username, email: parsed.data.email || null, notes: parsed.data.notes, tags: parsed.data.tags, favorite: parsed.data.favorite, archived: parsed.data.archived, strength: health.strength, healthScore: health.score, ...encrypted } });
  return NextResponse.json({ item });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  await prisma.passwordEntry.delete({ where: { id, userId: session.user.id } });
  return new Response(null, { status: 204 });
}
