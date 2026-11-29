import { scalekit } from "@/lib/scalekit";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin
  ).replace(/\/+$/, "");
  const redirectUrl = `${baseUrl}/api/auth/callback`;

  if (!code) {
    return NextResponse.json({ error: "Code not found" }, { status: 400 });
  }

  try {
    const session = await scalekit.authenticateWithCode(code, redirectUrl);
    const isHttps =
      baseUrl.startsWith("https://") || req.nextUrl.protocol === "https:";
    const response = NextResponse.redirect(new URL("/", baseUrl));
    response.cookies.set("access_token", session.accessToken, {
      httpOnly: true,
      secure: isHttps,
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });
    return response;
  } catch (error) {
    console.error("AUTH CALLBACK ERROR:", error);
    return NextResponse.json(
      { error: "Authentication failed" },
      { status: 500 }
    );
  }
}
