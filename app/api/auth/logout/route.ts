import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/ko", request.url), 303);
  response.cookies.delete("admin_session");
  return response;
}
