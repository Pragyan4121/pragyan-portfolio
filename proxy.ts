import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

function getSessionSecret() {
  const secret = process.env.SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must be at least 32 characters.");
  }

  return new TextEncoder().encode(secret);
}

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Public portfolio
  if (!path.startsWith("/admin") && !path.startsWith("/api/admin")) {
    return NextResponse.next();
  }

  // Login page must remain public
  if (path === "/admin/login") {
    return NextResponse.next();
  }

  // Login API must remain public
  if (path === "/api/admin/login") {
    return NextResponse.next();
  }

  const token = request.cookies.get("portfolio_session")?.value;

  if (!token) {
    // API requests should receive JSON instead of redirect
    if (path.startsWith("/api/admin")) {
      return NextResponse.json(
        {
          message: "Unauthorized.",
        },
        {
          status: 401,
        },
      );
    }

    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  try {
    await jwtVerify(token, getSessionSecret());

    return NextResponse.next();
  } catch {
    if (path.startsWith("/api/admin")) {
      const response = NextResponse.json(
        {
          message: "Session expired.",
        },
        {
          status: 401,
        },
      );

      response.cookies.delete("portfolio_session");

      return response;
    }

    const response = NextResponse.redirect(
      new URL("/admin/login", request.url),
    );

    response.cookies.delete("portfolio_session");

    return response;
  }
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
