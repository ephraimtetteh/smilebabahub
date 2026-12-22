// src/lib/proxyHeaders.ts
// Requests to /api/* reach the backend from Vercel's servers, not from the
// visitor — so without help the backend sees one Vercel IP for everyone, and
// a login rate limit would lock out all website users together.
// Vercel sets x-real-ip / x-forwarded-for to the real visitor (it overwrites
// whatever the browser sent). We pass that on with a shared secret so the
// backend can trust it — and ONLY when the secret matches.
// Env (server-only, never NEXT_PUBLIC_): WEB_PROXY_SECRET — same value on Render.

export const CLIENT_IP_HEADER = "x-sb-client-ip";
export const PROXY_SECRET_HEADER = "x-sb-proxy-secret";

export function visitorHeaders(h: Headers): Record<string, string> {
  const secret = process.env.WEB_PROXY_SECRET;
  if (!secret) return {};
  const ip = (h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0] || "").trim();
  if (!/^[0-9a-f:.]{3,45}$/i.test(ip)) return {};
  return { [CLIENT_IP_HEADER]: ip, [PROXY_SECRET_HEADER]: secret };
}
