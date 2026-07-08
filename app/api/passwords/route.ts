import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { encryptSecret, decryptSecret } from "@/lib/crypto";
import { analyzePassword } from "@/lib/password-health";
import { passwordEntrySchema } from "@/lib/validators";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query") ?? "";
  const archived = searchParams.get("archived") === "true";
  const favorite = searchParams.get("favorite") === "true";
  const entries = await prisma.passwordEntry.findMany({
    where: { userId: session.user.id, archived, ...(favorite ? { favorite: true } : {}), OR: query ? [{ websiteName: { contains: query, mode: "insensitive" } }, { username: { contains: query, mode: "insensitive" } }, { email: { contains: query, mode: "insensitive" } }] : undefined },
    orderBy: { updatedAt: "desc" },
    take: 25,
    include: { category: true }
  });
  return NextResponse.json({ items: entries.map((entry) => ({ ...entry, password: decryptSecret(entry.encryptedSecret, entry.iv, entry.authTag), favicon: entry.websiteUrl ? `https://www.google.com/s2/favicons?domain=${entry.websiteUrl}&sz=64` : null })) });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = passwordEntrySchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const encrypted = encryptSecret(parsed.data.password);
  const health = analyzePassword(parsed.data.password);
  const entry = await prisma.passwordEntry.create({ data: { userId: session.user.id, websiteName: parsed.data.websiteName, websiteUrl: parsed.data.websiteUrl || null, username: parsed.data.username, email: parsed.data.email || null, notes: parsed.data.notes, tags: parsed.data.tags, favorite: parsed.data.favorite, archived: parsed.data.archived, strength: health.strength, healthScore: health.score, ...encrypted } });
  await prisma.securityAuditLog.create({ data: { userId: session.user.id, event: "PASSWORD_CREATED", metadata: { entryId: entry.id } } });
  return NextResponse.json({ item: entry }, { status: 201 });
}