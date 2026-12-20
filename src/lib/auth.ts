import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAuthSecret, getLocalAdminCredentials } from "@/lib/authConfig";
import { isSupabaseConfigured, getSupabaseClient } from "@/lib/supabaseClient";

export const AUTH_COOKIE = "motive_admin_session";
export { getLocalAdminCredentials };

function secretKey(): Uint8Array | null {
  const secret = getAuthSecret();
  return secret ? new TextEncoder().encode(secret) : null;
}

export async function createLocalSessionToken(email: string): Promise<string> {
  const key = secretKey();
  if (!key) {
    throw new Error("AUTH_SECRET is required outside local development.");
  }
  return new SignJWT({ email, role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(key);
}

export async function verifyLocalSessionToken(
  token: string,
): Promise<{ email: string; role: string } | null> {
  const key = secretKey();
  if (!key) return null;
  try {
    const { payload } = await jwtVerify(token, key);
    if (typeof payload.email !== "string") return null;
    return { email: payload.email, role: String(payload.role ?? "admin") };
  } catch {
    return null;
  }
}

export async function verifySupabaseAccessToken(
  token: string | undefined,
): Promise<{ email: string } | null> {
  if (!token || !isSupabaseConfigured()) return null;
  try {
    const supabase = getSupabaseClient();
    const { data } = await supabase.auth.getUser(token);
    if (data.user?.email) return { email: data.user.email };
  } catch {
    return null;
  }
  return null;
}

export async function getAdminSession(): Promise<{ email: string } | null> {
  const jar = await cookies();

  const supabaseSession = await verifySupabaseAccessToken(jar.get("sb-access-token")?.value);
  if (supabaseSession) return supabaseSession;

  const local = jar.get(AUTH_COOKIE)?.value;
  if (!local) return null;
  const session = await verifyLocalSessionToken(local);
  return session ? { email: session.email } : null;
}

/** Admin pages call this so a forged cookie cannot render the admin UI. */
export async function requireAdminSession(nextPath: string): Promise<{ email: string }> {
  const session = await getAdminSession();
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return session;
}
