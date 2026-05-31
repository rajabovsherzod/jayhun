import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Fast cookie check — no JWT crypto, no network call
function hasSession(req: NextRequest): boolean {
    return !!(
        req.cookies.get("next-auth.session-token") ??
        req.cookies.get("__Secure-next-auth.session-token")
    );
}

export function proxy(req: NextRequest) {
    const { pathname } = req.nextUrl;
    const loggedIn = hasSession(req);

    // /auth — redirect away if already logged in
    if (pathname.startsWith("/auth")) {
        if (loggedIn) return NextResponse.redirect(new URL("/", req.url));
        return NextResponse.next();
    }

    // /seller, /profile, /cart — must be logged in
    if (
        pathname.startsWith("/seller") ||
        pathname.startsWith("/profile") ||
        pathname.startsWith("/cart")
    ) {
        if (!loggedIn) return NextResponse.redirect(new URL("/auth", req.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/auth/:path*", "/seller/:path*", "/profile/:path*", "/cart/:path*"],
};
