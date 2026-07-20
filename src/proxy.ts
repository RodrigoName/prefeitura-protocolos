import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const COOKIE_NAME = "pmvv_session";

function getSecretKey(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET ??
    "dev-only-secret-troque-em-producao-nao-use-assim-no-github";
  return new TextEncoder().encode(secret);
}

export async function proxy(request: NextRequest) {
  const token = request.cookies.get(COOKIE_NAME)?.value;

  if (!token) {
    return redirecionarParaLogin(request);
  }

  try {
    await jwtVerify(token, getSecretKey());
    return NextResponse.next();
  } catch {
    return redirecionarParaLogin(request);
  }
}

function redirecionarParaLogin(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = "/login";
  url.searchParams.set("redirecionado", "1");
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin/:path*"],
};
