import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { getAuthSecret } from "@/lib/authConfig";

const AUTH_COOKIE = "motive_admin_session";

async function hasValidLocalSession(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const secret = getAuthSecret();
  if (!secret) return false;
  try {
    await jwtVerify(token, new TextEncoder().encode(secret));
    return true;
  } catch {
    return false;
  }
}

async function hasValidSupabaseSession(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return false;

  try {
    const response = await fetch(`${url.replace(/\/$/, "")}/auth/v1/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: anonKey,
      },
    });
    if (!response.ok) return false;
    const user = (await response.json()) as { email?: unknown };
    return typeof user.email === "string" && user.email.length > 0;
  } catch {
    return false;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  const localOk = await hasValidLocalSession(req.cookies.get(AUTH_COOKIE)?.value);
  const supabaseOk = await hasValidSupabaseSession(req.cookies.get("sb-access-token")?.value);

  if (localOk || supabaseOk) {
    return NextResponse.next();
  }

  const login = new URL("/login", req.url);
  login.searchParams.set("next", pathname);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/admin/:path*"],
};
