// Relay for Gemini calls. Google rejects the backend's (Render) location, so the
// backend sends requests here and they leave from Vercel's US region instead.
// Not an open proxy: needs the shared secret and only forwards generateContent.
const ALLOWED_PATH = /^v1(beta)?\/models\/[\w.-]+:generateContent$/;

export async function POST(request: Request): Promise<Response> {
  const secret = process.env.GEMINI_RELAY_SECRET;
  if (!secret || request.headers.get("x-relay-secret") !== secret) {
    return new Response("Forbidden", { status: 403 });
  }
  const path = new URL(request.url).searchParams.get("path") ?? "";
  if (!ALLOWED_PATH.test(path)) return new Response("Not found", { status: 404 });

  const upstream = await fetch(`https://generativelanguage.googleapis.com/${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-goog-api-key": request.headers.get("x-goog-api-key") ?? "",
    },
    body: await request.text(),
  });
  return new Response(await upstream.text(), {
    status: upstream.status,
    headers: { "content-type": upstream.headers.get("content-type") ?? "application/json" },
  });
}
