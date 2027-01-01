import { NextResponse } from "next/server";

export async function GET() {
  throw new Error("Sentry test error from production");
  return NextResponse.json({ ok: true });
}
