import { NextRequest, NextResponse } from "next/server";

import { isSameOriginMutation } from "@/lib/auth/request";
import { clearSessionCookie } from "@/lib/auth/session";

export function POST(request: NextRequest) {
  if (!isSameOriginMutation(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const response = NextResponse.redirect(new URL("/", request.nextUrl.origin), 303);
  clearSessionCookie(response);
  return response;
}
