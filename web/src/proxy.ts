import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

type SessionPayload = {
  user?: {
    id?: string;
    role?: string;
  };
} | null;

const ROLE_PREFIX_MAP: Array<{ prefix: string; role: string }> = [
  { prefix: "/dashboard/admin", role: "ADMIN" },
  { prefix: "/dashboard/manager", role: "MANAGER" },
  { prefix: "/dashboard/customer", role: "CUSTOMER" },
];

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const sessionRes = await fetch(
    new URL("/api/auth/get-session", request.url),
    {
      headers: {
        cookie: request.headers.get("cookie") ?? "",
      },
      cache: "no-store",
    }
  );

  const session: SessionPayload = sessionRes.ok
    ? await sessionRes.json().catch(() => null)
    : null;

  if (!session?.user?.id) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  const userRole = String(session.user.role || "CUSTOMER").toUpperCase();

  if (pathname === "/dashboard" || pathname === "/dashboard/") {
    return NextResponse.redirect(
      new URL(`/dashboard/${userRole.toLowerCase()}`, request.url)
    );
  }

  const matched = ROLE_PREFIX_MAP.find(
    (entry) => pathname === entry.prefix || pathname.startsWith(`${entry.prefix}/`)
  );

  if (matched && userRole !== matched.role) {
    return NextResponse.redirect(new URL("/unauthorized", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
