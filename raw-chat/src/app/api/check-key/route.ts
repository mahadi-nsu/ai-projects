import { NextResponse } from "next/server";

function reply(body: { ok: boolean; message: string; httpStatus?: number }, status: number) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST() {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) {
    return reply({
      ok: false,
      message: "Add ANTHROPIC_API_KEY to .env.local, save it, and restart the dev server.",
    }, 400);
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    "anthropic-version": "2026-10-21",
  };
  const workspaceId = process.env.ANTHROPIC_WORKSPACE_ID?.trim();
  if (workspaceId) headers["anthropic-workspace-id"] = workspaceId;

  try {
    // List models only; no message generation is requested.
    const response = await fetch("https://api.anthropic.com/v1/models?limit=1", {
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
    // Never forward raw provider bodies or credentials to the browser.
    await response.body?.cancel();

    if (response.ok) {
      return reply({
        ok: true,
        httpStatus: response.status,
        message: "Anthropic accepted your key. This confirms authentication, not your credit balance or ability to generate messages.",
      }, 200);
    }
    const messages: Record<number, string> = {
      400: "Anthropic rejected the request. Check your Console key settings; organization-scoped keys may require ANTHROPIC_WORKSPACE_ID.",
      401: "Anthropic did not accept the key. Check for a copying mistake, expiration, or a revoked key.",
      402: "Anthropic reported a billing issue. Check your Console billing settings.",
      403: "Access was denied. Check the key's workspace permissions and your organization status.",
      429: "Anthropic rate-limited this request. Wait a moment and try again.",
    };
    return reply({
      ok: false,
      httpStatus: response.status,
      message: messages[response.status] ?? "Anthropic could not complete the check. Try again later or check its service status.",
    }, response.status >= 500 ? 502 : response.status);
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return reply({
      ok: false,
      message: timedOut
        ? "Anthropic did not respond within 12 seconds. Please try again."
        : "Could not connect to Anthropic. Check your connection and try again.",
    }, timedOut ? 504 : 502);
  }
}
