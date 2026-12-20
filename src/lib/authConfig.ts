const DEV_AUTH_SECRET = "dev-motive-index-secret-change-me";
const DEV_ADMIN_EMAIL = "admin@motiveindex.local";
const DEV_ADMIN_PASSWORD = "motive-admin";

/** Local `next dev` may use the documented fallback credentials. Production may not. */
export function allowsDevAuthDefaults(): boolean {
  return process.env.NODE_ENV !== "production";
}

export function getAuthSecret(): string | null {
  const secret = process.env.AUTH_SECRET?.trim();
  if (secret) return secret;
  return allowsDevAuthDefaults() ? DEV_AUTH_SECRET : null;
}

export function getLocalAdminCredentials(): { email: string; password: string } | null {
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) return { email, password };
  if (!allowsDevAuthDefaults()) return null;
  return {
    email: email || DEV_ADMIN_EMAIL,
    password: password || DEV_ADMIN_PASSWORD,
  };
}
