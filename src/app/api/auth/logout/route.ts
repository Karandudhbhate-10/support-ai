import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET(req: NextRequest) {
  const cookieStore = await cookies();
  cookieStore.delete("access_token");
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || req.url;
  return NextResponse.redirect(new URL("/", baseUrl));
}
