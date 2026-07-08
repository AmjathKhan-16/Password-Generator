import { NextResponse } from "next/server";
export async function POST() { return NextResponse.json({ message: "Use Auth.js signOut() to clear secure HTTP-only session cookies." }); }
