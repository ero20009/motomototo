import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    // CAPTCHA yapılandırılmamışsa geçişe izin ver
    return NextResponse.json({ success: true });
  }

  let token = "";
  try {
    const body = await request.json();
    token = typeof body?.token === "string" ? body.token : "";
  } catch {
    token = "";
  }

  if (!token) {
    return NextResponse.json({ success: false, error: "CAPTCHA token missing" }, { status: 400 });
  }

  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ secret, response: token }),
  });
  const data = (await res.json()) as { success?: boolean };
  return NextResponse.json({ success: Boolean(data?.success) });
}
