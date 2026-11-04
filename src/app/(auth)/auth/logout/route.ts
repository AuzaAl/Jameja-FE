import { NextResponse, type NextRequest } from "next/server";

export function GET(request: NextRequest) {
  const url = new URL("/auth/login", request.url);
  const response = NextResponse.redirect(url);
  response.cookies.delete("jameja_session");
  response.cookies.delete("jameja_role");
  return response;
}
