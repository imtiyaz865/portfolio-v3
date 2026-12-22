import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SITE_DOMAIN } from "@/lib/config";

const SUBDOMAIN_TO_ROUTE: Record<string, string> = {
  dev: "/dev",
  design: "/design",
  community: "/community",
};

export function proxy(request: NextRequest) {
  const hostHeader = request.headers.get("host") ?? "";
  const hostname = hostHeader.split(":")[0].toLowerCase();
  const { pathname } = request.nextUrl;

  let matchedSubdomain: string | null = null;

  if (hostname.endsWith(`.${SITE_DOMAIN}`)) {
    matchedSubdomain = hostname.slice(0, -(SITE_DOMAIN.length + 1));
  } else if (hostname.endsWith(".localhost")) {
    matchedSubdomain = hostname.slice(0, -".localhost".length);
  }

  if (matchedSubdomain && matchedSubdomain in SUBDOMAIN_TO_ROUTE) {
    const targetPrefix = SUBDOMAIN_TO_ROUTE[matchedSubdomain];

    if (!pathname.startsWith(targetPrefix)) {
      const url = request.nextUrl.clone();
      url.pathname =
        pathname === "/" ? targetPrefix : `${targetPrefix}${pathname}`;
      return NextResponse.rewrite(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|mp4|woff2)$).*)",
  ],
};
