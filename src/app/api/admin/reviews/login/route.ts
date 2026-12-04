import { NextResponse } from "next/server";
import { ADMIN_COOKIE, adminEnabled, checkPassword, loginThrottled, newSessionToken, sessionCookie } from "@/lib/reviews-admin";

/** Staging-only review admin: POST = log in (sets the cookie), DELETE = log out. */

const notFound = () => new NextResponse("Not found", { status: 404 });

export async function POST(req: Request) {
  if (!adminEnabled()) return notFound();

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (loginThrottled(ip)) {
    return NextResponse.json({ success: false, message: "Too many attempts. Try again in a few minutes." }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const password = typeof body?.password === "string" ? body.password : "";
  if (!checkPassword(password)) {
    return NextResponse.json({ success: false, message: "Wrong password." }, { status: 401 });
  }

  const res = NextResponse.json({ success: true });
  res.cookies.set(ADMIN_COOKIE, newSessionToken(), sessionCookie);
  return res;
}

export async function DELETE() {
  if (!adminEnabled()) return notFound();
  const res = NextResponse.json({ success: true });
  res.cookies.set(ADMIN_COOKIE, "", { ...sessionCookie, maxAge: 0 });
  return res;
}
