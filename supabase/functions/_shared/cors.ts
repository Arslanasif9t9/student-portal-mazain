// supabase/functions/_shared/cors.ts
//
// Import CORS_HEADERS and call handlePreflight(req) as the FIRST line
// inside every serve() handler, before any auth check. A CORS preflight
// (OPTIONS) request never carries an Authorization header — if a function
// tries to verify the token before returning CORS headers, the browser
// blocks the real request before it's even sent, which is what happened
// to get-profile.

export const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers":
    "authorization, x-student-authorization, x-client-info, apikey, content-type",
};

export function handlePreflight(req: Request): Response | null {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: CORS_HEADERS });
  }
  return null;
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });
}