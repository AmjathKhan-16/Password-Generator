import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const entries = await prisma.passwordEntry.findMany({ where: { userId: session.user.id } });
  const score = entries.length ? Math.round(entries.reduce((sum, item) => sum + item.healthScore, 0) / entries.length) : 0;
  const duplicateGroups = new Map<string, number>();
  entries.forEach((entry) => duplicateGroups.set(entry.encryptedSecret, (duplicateGroups.get(entry.encryptedSecret) ?? 0) + 1));
  return NextResponse.json({ score, healthPercentage: score, duplicates: [...duplicateGroups.values()].filter((count) => count > 1).length, expiringSoon: entries.filter((entry) => entry.expiresAt && entry.expiresAt < new Date(Date.now() + 1000 * 60 * 60 * 24 * 30)).length });
}
