import { endpoints } from "@/api/endpoints";
import { eventReader, reconnectDelay, type StreamEvent } from "@/utils/spaceLive";

interface Listener {
  /** The newest change that is known, to be told only what came after it. */
  since: () => number;
  onEvent: (event: StreamEvent) => void;
  /** Whether changes come in by themselves now. */
  onLive: (live: boolean) => void;
  /** Renews the session. Its failure is not the stream's business. */
  renew: () => Promise<unknown>;
}

const HEARTBEAT_LIMIT_MS = 60_000; // the server says something at least every 25 seconds
const OFF = [204, 403, 404]; // switched off, or not for me: the boards ask every now and then instead

/** Follows a space until the returned function is called. Always on this site's own address, which adds the session. */
export function followSpace(key: string, { since, onEvent, onLive, renew }: Listener): () => void {
  const stop = new AbortController();
  const wait = (ms: number) => new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, ms);
    stop.signal.addEventListener("abort", () => { clearTimeout(timer); resolve(); }, { once: true });
  });

  /** One connection. True when it was a good one. */
  async function connect(): Promise<{ good: boolean; status: number; retryAfter: number }> {
    const one = new AbortController();
    const end = () => one.abort();
    stop.signal.addEventListener("abort", end, { once: true });
    let silence = setTimeout(end, HEARTBEAT_LIMIT_MS);
    let good = false;
    try {
      const response = await fetch(`${endpoints.spaces.byKey(key)}/live?since=${since()}`, { credentials: "include", signal: one.signal, cache: "no-store" });
      if (response.status !== 200 || !response.body) return { good, status: response.status, retryAfter: Number(response.headers.get("retry-after")) || 0 };
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      const read = eventReader();
      good = true;
      onLive(true);
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        clearTimeout(silence);
        silence = setTimeout(end, HEARTBEAT_LIMIT_MS);
        read(value).forEach(onEvent);
      }
    } catch {
      // The network went away, or it stayed silent too long: connect again.
    } finally {
      clearTimeout(silence);
      stop.signal.removeEventListener("abort", end);
    }
    return { good, status: good ? 200 : 0, retryAfter: 0 };
  }

  async function run() {
    let failures = 0;
    while (!stop.signal.aborted) {
      const { good, status, retryAfter } = await connect();
      if (stop.signal.aborted) return;
      failures = good ? 0 : failures + 1;
      if (!good) onLive(false);
      if (OFF.includes(status)) return;
      if (status === 401) await renew().catch(() => undefined);
      await wait(Math.max(retryAfter * 1_000, 0) + reconnectDelay(failures, Math.random()));
    }
  }
  void run();
  return () => stop.abort();
}
