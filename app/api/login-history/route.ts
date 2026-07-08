import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
export async function GET() { const session = await auth(); if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); return NextResponse.json({ history: await prisma.loginHistory.findMany({ where: { userId: session.user.id }, orderBy: { createdAt: "desc" }, take: 25 }) }); }
