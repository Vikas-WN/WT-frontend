import { NextRequest, NextResponse } from "next/server";

import { backendMisconfiguredResponse, backendUnavailableResponse, buildUpstreamAuthHeaders, getBackendBaseUrl, isBackendMisconfigured } from "@/lib/serverApi";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const SPACE_KEY = /^[A-Za-z][A-Za-z0-9]{1,9}$/;
const REVISION = /^\d{1,18}$/;

/** The live connection of a space. The proxy for everything else waits for the whole answer, and this one never ends: it is passed on as it comes. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  if (isBackendMisconfigured()) return backendMisconfiguredResponse();
  const { key } = await params;
  const since = request.nextUrl.searchParams.get("since") ?? "0";
  if (!SPACE_KEY.test(key) || !REVISION.test(since)) return NextResponse.json({ detail: "invalid_api_path" }, { status: 400 });

  const headers = buildUpstreamAuthHeaders(request);
  headers.set("accept", "text/event-stream");
  headers.delete("accept-encoding"); // compressing would hold events back
  let upstream: Response;
  try {
    // When the browser leaves, the connection behind this one ends too.
    upstream = await fetch(`${getBackendBaseUrl()}/api/v1/spaces/${key}/live?since=${since}`, { headers, signal: request.signal, cache: "no-store", redirect: "manual" });
  } catch {
    return request.signal.aborted ? new NextResponse(null, { status: 499 }) : backendUnavailableResponse();
  }
  if (upstream.status !== 200 || !upstream.body) {
    await upstream.body?.cancel();
    const retry = upstream.headers.get("retry-after");
    return new NextResponse(null, { status: upstream.status === 200 ? 502 : upstream.status, headers: retry ? { "retry-after": retry } : undefined });
  }
  return new NextResponse(upstream.body, { headers: { "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-store, no-transform", "x-accel-buffering": "no" } });
}
