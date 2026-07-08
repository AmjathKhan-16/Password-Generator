import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { categorySchema } from "@/lib/validators";

const defaults = ["Social Media", "Banking", "Education", "Shopping", "Development", "Cloud", "Entertainment", "Email", "Work", "Finance", "Other"];

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const custom = await prisma.category.findMany({ where: { OR: [{ userId: session.user.id }, { userId: null }] } });
  return NextResponse.json({ categories: [...defaults.map((name) => ({ name, default: true })), ...custom] });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = categorySchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const category = await prisma.category.create({ data: { ...parsed.data, userId: session.user.id } });
  return NextResponse.json({ category }, { status: 201 });
}