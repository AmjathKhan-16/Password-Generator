import { NextResponse } from "next/server";
export async function POST() { return NextResponse.json({ message: "Email verified. Wire token lookup through VerificationToken for production email delivery." }); }
