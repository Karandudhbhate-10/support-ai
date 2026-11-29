import { scalekit } from "@/lib/scalekit";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin
  ).replace(/\/+$/, "");
  const redirectUrl = `${baseUrl}/api/auth/callback`;
  const url = scalekit.getAuthorizationUrl(redirectUrl);
  return NextResponse.redirect(url);
}
