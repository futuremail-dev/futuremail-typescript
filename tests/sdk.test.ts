// Generated SDK source. Changes are synchronized from FutureMail.
import { describe, expect, test } from "bun:test";
import { FutureMail, FutureMailError } from "../src/index";

describe("FutureMail SDK fixes", () => {
  test("non-JSON proxy error responses (502/503 HTML) throw typed FutureMailError instead of SyntaxError", async () => {
    const fm = new FutureMail({
      apiKey: "fm_live_test",
      baseUrl: "https://api.example.test",
      fetch: (async () =>
        new Response("<html><body>502 Bad Gateway</body></html>", {
          status: 502,
          headers: { "content-type": "text/html" },
        })) as unknown as typeof fetch,
    });

    try {
      await fm.me();
      expect.unreachable("Expected FutureMailError");
    } catch (err) {
      expect(err).toBeInstanceOf(FutureMailError);
      const fmErr = err as FutureMailError;
      expect(fmErr.status).toBe(502);
      expect(fmErr.code).toBe("http_error");
      expect(fmErr.message).toContain("502");
    }
  });

  test("preserves requestId, fix, and docs on FutureMailError", async () => {
    const fm = new FutureMail({
      apiKey: "fm_live_test",
      baseUrl: "https://api.example.test",
      fetch: (async () =>
        Response.json(
          {
            error: {
              code: "not_found",
              message: "Email not found",
              fix: "Check the id.",
              docs: "https://futuremail.dev/developers/api#errors",
              requestId: "req_abc123",
            },
          },
          { status: 404 },
        )) as unknown as typeof fetch,
    });

    try {
      await fm.emails.get("msg_missing");
      expect.unreachable("Expected FutureMailError");
    } catch (err) {
      expect(err).toBeInstanceOf(FutureMailError);
      const fmErr = err as FutureMailError;
      expect(fmErr.status).toBe(404);
      expect(fmErr.code).toBe("not_found");
      expect(fmErr.fix).toBe("Check the id.");
      expect(fmErr.docs).toBe("https://futuremail.dev/developers/api#errors");
      expect(fmErr.requestId).toBe("req_abc123");
    }
  });

  test("encodes path parameters across threads, domains, mailboxes, drafts, apiKeys, webhooks, and admin.orgs.get", async () => {
    const urls: string[] = [];
    const fm = new FutureMail({
      apiKey: "fm_live_test",
      baseUrl: "https://api.example.test",
      fetch: (async (input: RequestInfo | URL) => {
        urls.push(String(input));
        return Response.json({});
      }) as unknown as typeof fetch,
    });

    const id = "a/b?c#d";
    const enc = encodeURIComponent(id);
    await fm.threads.get(id);
    await fm.threads.update(id, { read: true });
    await fm.threads.delete(id);
    await fm.domains.get(id);
    await fm.domains.verify(id);
    await fm.domains.update(id, { openTracking: true });
    await fm.domains.delete(id);
    await fm.mailboxes.get(id);
    await fm.mailboxes.update(id, { name: "x" });
    await fm.mailboxes.delete(id);
    await fm.drafts.update(id, { subject: "s" });
    await fm.drafts.delete(id);
    await fm.drafts.addAttachment(id, { filename: "a.txt", content: "YQ==" });
    await fm.drafts.deleteAttachment(id, "att/1");
    await fm.apiKeys.update(id, { name: "k" });
    await fm.apiKeys.delete(id);
    await fm.webhooks.update(id, { enabled: false });
    await fm.webhooks.delete(id);
    await fm.webhooks.deliveries(id);
    await fm.webhooks.test(id);
    await fm.webhooks.replay(id, "del/1");
    await fm.admin.orgs.get(id);
    await fm.admin.orgs({ q: "acme" });

    for (const u of urls.slice(0, -1)) {
      expect(u).toContain(enc);
    }
    expect(urls.at(-2)).toBe(`https://api.example.test/v1/admin/orgs/${enc}`);
    expect(urls.at(-1)).toBe("https://api.example.test/v1/admin/orgs?q=acme");
  });

  test("emails.reschedule rejects invalid dates with FutureMailError instead of RangeError", async () => {
    const fm = new FutureMail({ apiKey: "fm_live_test", baseUrl: "https://api.example.test" });
    try {
      await fm.emails.reschedule("msg_1", "not-a-valid-date");
      expect.unreachable("Expected FutureMailError");
    } catch (err) {
      expect(err).toBeInstanceOf(FutureMailError);
      expect((err as FutureMailError).code).toBe("invalid_date");
    }
  });

  test("download methods retry on 429 using Retry-After", async () => {
    const counts = new Map<string, number>();
    const fm = new FutureMail({
      apiKey: "fm_live_test",
      baseUrl: "https://api.example.test",
      maxRetries: 2,
      fetch: (async (input: RequestInfo | URL) => {
        const u = String(input);
        const n = (counts.get(u) ?? 0) + 1;
        counts.set(u, n);
        if (n === 1) {
          return new Response(JSON.stringify({ error: { code: "rate_limit_exceeded", message: "Slow down" } }), {
            status: 429,
            headers: { "retry-after": "0" },
          });
        }
        return new Response("hello-body", {
          status: 200,
          headers: {
            "content-type": "application/octet-stream",
            "x-futuremail-content-type": "text/plain",
            "content-disposition": 'attachment; filename="hi.txt"',
          },
        });
      }) as unknown as typeof fetch,
    });

    expect(await fm.emails.raw("msg_1")).toBe("hello-body");
    expect(await fm.emails.app("msg_1")).toBe("hello-body");
    expect((await fm.attachments.download("att_1")).filename).toBe("hi.txt");
    expect(await (await fm.attachments.blob("att_2")).text()).toBe("hello-body");
    expect(await (await fm.drafts.attachmentContent("drf_1", "datt_1")).text()).toBe("hello-body");
    expect((await fm.drafts.downloadAttachment("drf_1", "datt_2")).filename).toBe("hi.txt");
    for (const n of counts.values()) expect(n).toBe(2);
  });

  test("timeoutMs aborts hung requests, while waitFor accepts explicit signal without default timeout abort", async () => {
    let waitSignalAborted = false;
    const fm = new FutureMail({
      apiKey: "fm_live_test",
      baseUrl: "https://api.example.test",
      timeoutMs: 30,
      fetch: ((input: RequestInfo | URL, init?: RequestInit) => {
        const u = String(input);
        return new Promise<Response>((resolve, reject) => {
          init?.signal?.addEventListener("abort", () => {
            if (u.includes("/wait")) waitSignalAborted = true;
            reject(init.signal?.reason ?? new Error("Aborted"));
          });
          if (u.includes("/wait")) {
            setTimeout(() => resolve(new Response(null, { status: 204 })), 60);
          }
        });
      }) as unknown as typeof fetch,
    });

    // Normal request times out after 30ms
    await expect(fm.me()).rejects.toThrow(/timed out/i);

    // waitFor should NOT be aborted by the 30ms default timeoutMs
    expect(await fm.emails.waitFor({ timeout: 1 })).toBeNull();
    expect(waitSignalAborted).toBe(false);

    // Explicit signal DOES abort waitFor
    const ac = new AbortController();
    setTimeout(() => ac.abort(new Error("caller_cancel")), 10);
    await expect(fm.channel.messages.waitFor({ timeout: 5 }, { signal: ac.signal })).rejects.toThrow("caller_cancel");
    expect(waitSignalAborted).toBe(true);
  });

  test("events.subscribe parses CRLF SSE chunks and cancels reconnect timer on close()", async () => {
    const encoder = new TextEncoder();
    const received: unknown[] = [];
    let fetchCalls = 0;

    const fm = new FutureMail({
      apiKey: "fm_live_test",
      baseUrl: "https://api.example.test",
      fetch: (async () => {
        fetchCalls++;
        if (fetchCalls === 1) {
          const stream = new ReadableStream<Uint8Array>({
            start(controller) {
              // Split across chunks including CRLF boundary
              controller.enqueue(encoder.encode("event: ready\r\ndata: {}\r\n\r\nevent: email.delivered\r"));
              controller.enqueue(encoder.encode('\ndata: {"messageId":"msg_1","tags":[]}\r\n\r\n'));
              controller.close();
            },
          });
          return new Response(stream, { status: 200, headers: { "content-type": "text/event-stream" } });
        }
        throw new Error("should not reconnect after close");
      }) as unknown as typeof fetch,
    });

    const done = new Promise<void>((resolve) => {
      const sub = fm.events.subscribe((e) => {
        received.push(e);
        sub.close();
        resolve();
      });
    });

    await done;
    expect(received).toEqual([{ type: "email.delivered", data: { messageId: "msg_1", tags: [] } }]);
    await new Promise((r) => setTimeout(r, 50));
    expect(fetchCalls).toBe(1);
  });

  test("events.subscribe parses SSE id: field into callback metadata", async () => {
    const encoder = new TextEncoder();
    const seen: Array<{ type: string; id?: string }> = [];

    const fm = new FutureMail({
      apiKey: "fm_live_test",
      baseUrl: "https://api.example.test",
      fetch: (async () => {
        const stream = new ReadableStream<Uint8Array>({
          start(controller) {
            controller.enqueue(
              encoder.encode(
                'id: evt_101\nevent: email.delivered\ndata: {"messageId":"msg_1","tags":[]}\n\n' +
                  'event: email.bounced\ndata: {"messageId":"msg_2","reason":"bad","bounceType":"permanent","tags":[]}\n\n',
              ),
            );
            controller.close();
          },
        });
        return new Response(stream, { status: 200, headers: { "content-type": "text/event-stream" } });
      }) as unknown as typeof fetch,
    });

    await new Promise<void>((resolve) => {
      const sub = fm.events.subscribe((e, meta) => {
        seen.push({ type: e.type, id: meta.id });
        if (seen.length === 2) {
          sub.close();
          resolve();
        }
      });
    });

    expect(seen).toEqual([
      { type: "email.delivered", id: "evt_101" },
      { type: "email.bounced", id: undefined },
    ]);
  });

  test("events.subscribe close() cancels in-flight ticket acquisition without falling back to /v1/events", async () => {
    const urls: string[] = [];
    let ticketAborted = false;

    const fm = new FutureMail({
      apiKey: "fm_live_test",
      baseUrl: "https://api.example.test",
      fetch: ((input: RequestInfo | URL, init?: RequestInit) => {
        const u = String(input);
        urls.push(u);
        return new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => {
            if (u.includes("/v1/events/ticket")) ticketAborted = true;
            reject(init.signal?.reason ?? new Error("Aborted"));
          });
        });
      }) as unknown as typeof fetch,
    });

    const sub = fm.events.subscribe(() => {}, { useTicket: true });
    await new Promise((r) => setTimeout(r, 15));
    sub.close();
    await new Promise((r) => setTimeout(r, 30));

    expect(ticketAborted).toBe(true);
    expect(urls).toEqual(["https://api.example.test/v1/events/ticket"]);
  });

  test("events.subscribe close() inside first callback of a 2-event chunk stops the second event", async () => {
    const encoder = new TextEncoder();
    const seen: string[] = [];

    const fm = new FutureMail({
      apiKey: "fm_live_test",
      baseUrl: "https://api.example.test",
      fetch: (async () => {
        const stream = new ReadableStream<Uint8Array>({
          start(controller) {
            controller.enqueue(
              encoder.encode(
                'id: evt_1\nevent: email.delivered\ndata: {"messageId":"msg_1","tags":[]}\n\n' +
                  'id: evt_2\nevent: email.delivered\ndata: {"messageId":"msg_2","tags":[]}\n\n',
              ),
            );
            controller.close();
          },
        });
        return new Response(stream, { status: 200, headers: { "content-type": "text/event-stream" } });
      }) as unknown as typeof fetch,
    });

    await new Promise<void>((resolve) => {
      const sub = fm.events.subscribe((e) => {
        seen.push((e.data as { messageId: string }).messageId);
        sub.close();
        resolve();
      });
    });

    await new Promise((r) => setTimeout(r, 25));
    expect(seen).toEqual(["msg_1"]);
  });

  test("events.subscribe does not reset backoff on short-lived 200 streams without events, and resets after a real event", async () => {
    const encoder = new TextEncoder();
    const delays: number[] = [];
    const origSetTimeout = globalThis.setTimeout;
    let streamCount = 0;

    globalThis.setTimeout = ((cb: (...args: any[]) => void, ms?: number, ...args: any[]) => {
      if (typeof ms === "number" && ms >= 1000) {
        delays.push(ms);
        return origSetTimeout(cb, 0, ...args);
      }
      return origSetTimeout(cb, ms, ...args);
    }) as typeof setTimeout;

    try {
      const fm = new FutureMail({
        apiKey: "fm_live_test",
        baseUrl: "https://api.example.test",
        fetch: (async () => {
          streamCount++;
          const body =
            streamCount === 4
              ? 'id: evt_ok\nevent: email.delivered\ndata: {"messageId":"msg_1","tags":[]}\n\n'
              : "event: ready\ndata: {}\n\n";
          const stream = new ReadableStream<Uint8Array>({
            start(controller) {
              controller.enqueue(encoder.encode(body));
              controller.close();
            },
          });
          return new Response(stream, { status: 200, headers: { "content-type": "text/event-stream" } });
        }) as unknown as typeof fetch,
      });

      await new Promise<void>((resolve) => {
        const sub = fm.events.subscribe(() => {}, {
          onOpen: () => {
            if (streamCount >= 5) {
              sub.close();
              resolve();
            }
          },
        });
      });

      // Delays 1..3 escalate (attempt 0 -> 1 -> 2): ~2s, ~4s, ~8s
      expect(delays.length).toBeGreaterThanOrEqual(4);
      expect(delays[0]!).toBeGreaterThanOrEqual(1500);
      expect(delays[0]!).toBeLessThanOrEqual(2500);
      expect(delays[1]!).toBeGreaterThanOrEqual(3000);
      expect(delays[1]!).toBeLessThanOrEqual(5000);
      expect(delays[2]!).toBeGreaterThanOrEqual(6000);
      expect(delays[2]!).toBeLessThanOrEqual(10000);
      // Stream 4 delivered a real event, resetting attempt back to 0 (~2s)
      expect(delays[3]!).toBeGreaterThanOrEqual(1500);
      expect(delays[3]!).toBeLessThanOrEqual(2500);
    } finally {
      globalThis.setTimeout = origSetTimeout;
    }
  });

  test("throwResponseError rethrows abort/timeout errors instead of masking as FutureMailError(http_error)", async () => {
    const fm = new FutureMail({
      apiKey: "fm_live_test",
      baseUrl: "https://api.example.test",
      timeoutMs: 30,
      fetch: (async (_input: RequestInfo | URL, init?: RequestInit) => {
        const body = new ReadableStream<Uint8Array>({
          start(controller) {
            init?.signal?.addEventListener("abort", () => {
              controller.error(init.signal?.reason ?? new Error("Aborted"));
            });
          },
        });
        return new Response(body, { status: 500 });
      }) as unknown as typeof fetch,
    });

    try {
      await fm.emails.raw("msg_1");
      expect.unreachable("Expected timeout error");
    } catch (err) {
      expect(err).not.toBeInstanceOf(FutureMailError);
      expect((err as Error).name).toBe("TimeoutError");
    }

    const ac = new AbortController();
    setTimeout(() => ac.abort(new Error("caller_cancelled_error_body")), 10);
    try {
      await fm.attachments.download("att_1", { signal: ac.signal });
      expect.unreachable("Expected caller abort error");
    } catch (err) {
      expect(err).not.toBeInstanceOf(FutureMailError);
      expect((err as Error).message).toBe("caller_cancelled_error_body");
    }
  });
});
