// Generated SDK source. Changes are synchronized from FutureMail.
/**
 * FutureMail TypeScript SDK
 *
 *   import { FutureMail } from "@futuremail/sdk";
 *   const fm = new FutureMail({ apiKey: process.env.FUTUREMAIL_API_KEY });
 *
 *   await fm.emails.send({ from: "me@mydomain.com", to: "ada@example.com", subject: "Hi", text: "Hello!" });
 *   const code = (await fm.emails.waitFor({ from: "github.com", timeout: 120 }))?.extracted.otp;
 */
import type {
  OAuthAuthorizeInfo,
  OAuthAuthorizeParams,
  OAuthDecisionInput,
  AcceptInviteInput,
  AddSuppressionsInput,
  AdminOrgSummary,
  AdminOrgTimeline,
  AdminOverview,
  AcceptChannelPairingInput,
  AcceptChannelPairingResult,
  AgentChannelUsage,
  AgentEndpointHeaders,
  AgentMessage,
  AgentPublicProfile,
  BlockConnectionInput,
  ChannelConnection,
  ChannelPairing,
  ChannelPeersResponse,
  ChannelQueueBatch,
  ChannelQueueParams,
  CommitChannelQueueInput,
  CreateAgentEndpointInput,
  CreateChannelPairingInput,
  JoinChannelInput,
  JoinChannelResult,
  ListChannelMessagesParams,
  ListChannelPairingsParams,
  ListConnectionsParams,
  OrgAgentChannelRestrictionInput,
  ReplyChannelMessageInput,
  RequestConnectionInput,
  RichContent,
  SendChannelMessageInput,
  SendChannelMessageResult,
  SseTicketResponse,
  UpdateAgentEndpointHeadersInput,
  UpdateAgentEndpointInput,
  UpdateAgentProfileInput,
  UpdateChannelThreadInput,
  UpdateConnectionInput,
  UpdateOrgAgentSettingsInput,
  VerifyAgentEndpointInput,
  WaitChannelMessageParams,
  DeleteAccountInput,
  OnboardingSurveyInput,
  Billing,
  ChangePlanInput,
  StaffOverrideInput,
  OrgTrackingInput,
  SuspendOrgInput,
  AddSuppressionsResult,
  CheckSuppressionsResult,
  Address,
  AgentProvisioned,
  AuditLogEntry,
  ApiKey,
  ApiKeyWithSecret,
  AuthConfig,
  BatchSendInput,
  BatchThreadsInput,
  Contact,
  ClerkAuthInput,
  CreateAddressInput,
  CreateAgentInput,
  CreateApiKeyInput,
  CreateDomainInput,
  MoveDomainInput,
  MoveDomainResult,
  CreateFormInput,
  CreateInviteInput,
  CreateMailboxInput,
  CreateOrgInput,
  CreateTemplateInput,
  CreateWebhookInput,
  Domain,
  Draft,
  DraftAttachment,
  DraftAttachmentInput,
  DraftInput,
  EmailEvent,
  Form,
  ForwardInput,
  FutureMailEvent,
  Invite,
  InvitePreview,
  InviteWithUrl,
  List,
  ListAuditLogParams,
  ListEmailsParams,
  ListRequestLogsParams,
  ListSuppressionsParams,
  ListThreadsParams,
  Lane,
  LaneCounts,
  LaneCountsParams,
  InboxAi,
  UpdateInboxAiInput,
  LoginInput,
  Mailbox,
  Me,
  Message,
  Metrics,
  MetricsParams,
  OrgDetail,
  OrgMember,
  OrgMembership,
  PageParams,
  RenderTemplateInput,
  RenderedTemplate,
  ReplyInput,
  RequestLog,
  SendEmailInput,
  SignupInput,
  SimulateInboundInput,
  Suppression,
  Template,
  Thread,
  ThreadWithMessages,
  UpdateAddressInput,
  UpdateDomainInput,
  UpdateEmailInput,
  UpdateFormInput,
  UpdateMailboxInput,
  UpdateMemberInput,
  UpdateOrgInput,
  UpdateThreadInput,
  UpdateApiKeyInput,
  UpdateTemplateInput,
  UpdateWebhookInput,
  User,
  WaitForEmailParams,
  Webhook,
  WebhookDelivery,
} from "./shared/index";

export * from "./shared/index";

export interface FutureMailOptions {
  /** API key (`fm_live_…`). Defaults to process.env.FUTUREMAIL_API_KEY. Omit in the browser to use the session cookie. */
  apiKey?: string;
  /** Defaults to process.env.FUTUREMAIL_API_URL or https://api.futuremail.dev */
  baseUrl?: string;
  /** Custom fetch (tests, proxies). */
  fetch?: typeof fetch;
  /** Browser: send cookies with requests. Defaults to "include" when no apiKey is set. */
  credentials?: RequestCredentials;
  /**
   * How many times to retry a request rejected with 429 (rate limited), waiting for
   * `Retry-After` (capped at 10s) between attempts. A 429 means the request was not
   * processed, so retrying sends is safe. Other errors are never retried. Default 2; 0 disables.
   */
  maxRetries?: number;
  /**
   * Optional default per-request timeout in milliseconds (omit or 0 for no default timeout).
   * Not applied to long-poll wait calls (`emails.waitFor`, `channel.messages.waitFor`) or SSE streams;
   * pass a per-call `signal` to cancel those.
   */
  timeoutMs?: number;
}

export class FutureMailError extends Error {
  public readonly fix: string | null;
  public readonly docs: string | null;
  public readonly requestId: string | null;
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details: { suggestion?: string; domain?: string; fix?: string; docs?: string; requestId?: string } = {},
  ) {
    super(message);
    this.name = "FutureMailError";
    this.fix = details.fix ?? null;
    this.docs = details.docs ?? null;
    this.requestId = details.requestId ?? null;
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

const idem = (key?: string) => (key ? { "idempotency-key": key } : undefined);

/* ── React Email ───────────────────────────────────────────────────── */

/**
 * A React element, e.g. `<WelcomeEmail name="Ada" />`. Typed loosely so the SDK
 * doesn't depend on React; rendered with `@react-email/render` (install it yourself).
 */
export type ReactEmailNode = unknown;

/** `SendEmailInput` plus `react`: rendered to `html` (and `text` if you didn't pass one) before sending. */
export type SendEmailWithReact = SendEmailInput & { react?: ReactEmailNode };

type ReactEmailRenderer = {
  render: (node: unknown, opts?: { plainText?: boolean }) => string | Promise<string>;
  toPlainText?: (html: string) => string;
};

let reactRenderer: Promise<ReactEmailRenderer> | undefined;

/** Load `@react-email/render` lazily; a variable specifier keeps bundlers and tsc from requiring it. */
function loadReactRenderer(): Promise<ReactEmailRenderer> {
  const specifier = "@react-email/render";
  reactRenderer ??= import(/* webpackIgnore: true */ /* @vite-ignore */ specifier).then(
    (mod: Partial<ReactEmailRenderer> & { default?: Partial<ReactEmailRenderer> }) => {
      const r = typeof mod.render === "function" ? mod : mod.default;
      if (typeof r?.render !== "function") throw new Error("@react-email/render has no render() export");
      return r as ReactEmailRenderer;
    },
    (cause: unknown) => {
      reactRenderer = undefined;
      throw new FutureMailError(
        0,
        "react_renderer_missing",
        "Sending with `react` needs @react-email/render. Install it: `bun add @react-email/render` (or npm i @react-email/render).",
        { suggestion: cause instanceof Error ? cause.message : String(cause) },
      );
    },
  );
  return reactRenderer;
}

/** Replace `react` with rendered `html` (+ `text` unless given). Inputs without `react` pass through untouched. */
async function renderReactEmail(input: SendEmailWithReact): Promise<SendEmailInput> {
  if (!("react" in input)) return input;
  const { react, ...rest } = input;
  if (react === undefined || react === null) return rest;
  const r = await loadReactRenderer();
  const html = await r.render(react);
  const text = rest.text ?? (r.toPlainText ? r.toPlainText(html) : await r.render(react, { plainText: true }));
  return { ...rest, html, text };
}

/**
 * Iterate every item of a cursor-paginated list.
 *
 *   for await (const d of paginate((cursor) => fm.domains.list({ cursor }))) …
 *   const all = await listAll((cursor) => fm.addresses.list({ cursor }));
 */
export async function* paginate<T>(fetchPage: (cursor: string | undefined) => Promise<List<T>>): AsyncGenerator<T> {
  let cursor: string | undefined;
  do {
    const page = await fetchPage(cursor);
    yield* page.data;
    cursor = page.nextCursor ?? undefined;
  } while (cursor);
}

export function listAll<T>(fetchPage: (cursor: string | undefined) => Promise<List<T>>): Promise<T[]> {
  return (async () => {
    const out: T[] = [];
    for await (const item of paginate(fetchPage)) out.push(item);
    return out;
  })();
}

/* ── Webhook signature verification (Web Crypto: Node, Bun & browsers) ─ */

export interface WebhookVerifyOptions {
  /** Signing secret (`whsec_...` for Standard Webhooks v1, or `whsec_...` / hex for legacy `FutureMail-Signature`). */
  secret?: string;
  /** Ed25519 JWK(s) from `GET /.well-known/futuremail-webhook-keys` for Standard Webhooks `v2a` verification. */
  publicKeys?: JsonWebKey[];
  /** Maximum clock skew in seconds (default 300 = 5 minutes). Set 0 to disable timestamp freshness checks. */
  toleranceSeconds?: number;
  /** Override current unix timestamp in seconds (for tests). */
  nowSeconds?: number;
}

export interface WebhookVerifyResult {
  valid: boolean;
  scheme?: "standard_webhooks_v1" | "standard_webhooks_v2a" | "futuremail";
  webhookId?: string;
  timestamp?: number;
  reason?: string;
}

function headerLookup(headers: Headers | Record<string, string | string[] | undefined>, name: string): string | null {
  const lower = name.toLowerCase();
  if (typeof Headers !== "undefined" && headers instanceof Headers) return headers.get(lower);
  for (const [k, v] of Object.entries(headers as Record<string, string | string[] | undefined>)) {
    if (k.toLowerCase() === lower) return Array.isArray(v) ? (v[0] ?? null) : (v ?? null);
  }
  return null;
}

function bytesFromBase64(b64: string): Uint8Array {
  const norm = b64.replace(/-/g, "+").replace(/_/g, "/");
  const pad = norm.length % 4 === 0 ? norm : norm + "=".repeat(4 - (norm.length % 4));
  if (typeof Buffer !== "undefined") return new Uint8Array(Buffer.from(pad, "base64"));
  const bin = atob(pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function bytesToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== "undefined") return Buffer.from(bytes).toString("base64");
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}

function bytesToHex(bytes: Uint8Array): string {
  let out = "";
  for (const b of bytes) out += b.toString(16).padStart(2, "0");
  return out;
}

function constantTimeEqualStrings(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function hmacSha256(keyBytes: Uint8Array, message: string): Promise<Uint8Array> {
  const cryptoKey = await globalThis.crypto.subtle.importKey("raw", keyBytes.buffer as ArrayBuffer, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await globalThis.crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(message));
  return new Uint8Array(sig);
}

/**
 * Verify a FutureMail webhook delivery (Standard Webhooks v1 HMAC-SHA256, Standard Webhooks v2a
 * Ed25519, or legacy `FutureMail-Signature`). Safe for Node, Bun and browser runtimes.
 */
export async function verifyWebhookSignature(
  payload: string | Uint8Array,
  headers: Headers | Record<string, string | string[] | undefined>,
  opts: WebhookVerifyOptions,
): Promise<WebhookVerifyResult> {
  const raw = typeof payload === "string" ? payload : new TextDecoder().decode(payload);
  const tolerance = opts.toleranceSeconds ?? 300;
  const nowSec = opts.nowSeconds ?? Math.floor(Date.now() / 1000);

  const whId = headerLookup(headers, "webhook-id");
  const whTs = headerLookup(headers, "webhook-timestamp");
  const whSig = headerLookup(headers, "webhook-signature");

  if (whId && whTs && whSig) {
    const ts = Number(whTs);
    if (!Number.isFinite(ts)) return { valid: false, reason: "Invalid webhook-timestamp header" };
    if (tolerance > 0 && Math.abs(nowSec - ts) > tolerance) {
      return { valid: false, webhookId: whId, timestamp: ts, reason: "Webhook timestamp outside tolerance window" };
    }
    const signedContent = `${whId}.${whTs}.${raw}`;
    const entries = whSig.trim().split(/\s+/).filter(Boolean);

    if (opts.secret) {
      let keyBytes: Uint8Array | null = null;
      if (opts.secret.startsWith("whsec_")) {
        try {
          keyBytes = bytesFromBase64(opts.secret.slice(6));
        } catch {
          keyBytes = null;
        }
      } else {
        keyBytes = new TextEncoder().encode(opts.secret);
      }
      if (keyBytes && keyBytes.byteLength > 0) {
        const expected = bytesToBase64(await hmacSha256(keyBytes, signedContent));
        for (const entry of entries) {
          if (!entry.startsWith("v1,")) continue;
          if (constantTimeEqualStrings(entry.slice(3), expected)) {
            return { valid: true, scheme: "standard_webhooks_v1", webhookId: whId, timestamp: ts };
          }
        }
      }
    }

    if (opts.publicKeys?.length) {
      const msgBytes = new TextEncoder().encode(signedContent);
      for (const entry of entries) {
        if (!entry.startsWith("v2a,")) continue;
        let sigBytes: Uint8Array;
        try {
          sigBytes = bytesFromBase64(entry.slice(4));
        } catch {
          continue;
        }
        for (const jwk of opts.publicKeys) {
          try {
            const key = await globalThis.crypto.subtle.importKey("jwk", jwk, { name: "Ed25519" }, false, ["verify"]);
            const ok = await globalThis.crypto.subtle.verify("Ed25519", key, sigBytes.buffer as ArrayBuffer, msgBytes);
            if (ok) return { valid: true, scheme: "standard_webhooks_v2a", webhookId: whId, timestamp: ts };
          } catch {
            /* try next key */
          }
        }
      }
    }

    return { valid: false, webhookId: whId, timestamp: ts, reason: "No matching Standard Webhooks signature" };
  }

  // Fallback: legacy FutureMail-Signature: t=<unix>,v1=<hex>
  const legacy = headerLookup(headers, "futuremail-signature");
  if (legacy && opts.secret) {
    const parts = Object.fromEntries(legacy.split(",").map((p) => p.split("=", 2) as [string, string]));
    const ts = Number(parts.t);
    if (!Number.isFinite(ts) || !parts.v1) return { valid: false, reason: "Malformed FutureMail-Signature header" };
    if (tolerance > 0 && Math.abs(nowSec - ts) > tolerance) {
      return { valid: false, timestamp: ts, reason: "Webhook timestamp outside tolerance window" };
    }
    const expected = bytesToHex(await hmacSha256(new TextEncoder().encode(opts.secret), `${parts.t}.${raw}`));
    if (constantTimeEqualStrings(parts.v1, expected)) {
      return { valid: true, scheme: "futuremail", timestamp: ts };
    }
    return { valid: false, timestamp: ts, reason: "FutureMail-Signature mismatch" };
  }

  return { valid: false, reason: "Missing webhook signature headers" };
}

const MAX_RETRY_DELAY_MS = 10_000;

/** Wait before retrying a 429: `Retry-After` (seconds or HTTP date), else exponential backoff; capped at 10s. */
function retryDelayMs(res: Response, attempt: number): number {
  const header = res.headers.get("retry-after");
  let ms = NaN;
  if (header) {
    const secs = Number(header);
    ms = Number.isFinite(secs) ? secs * 1000 : Date.parse(header) - Date.now();
  }
  if (!Number.isFinite(ms) || ms < 0) ms = 500 * 2 ** attempt;
  return Math.min(ms, MAX_RETRY_DELAY_MS);
}

export interface StreamEventMeta {
  /** SSE `id:` field sent by the server (e.g. `evt_…`), when present. */
  id?: string;
}

export interface AttachmentFile {
  /** Attachment id (`att_…` or `datt_…`). */
  id: string;
  /** Filename from `Content-Disposition` (UTF-8 decoded when available). */
  filename: string;
  /** Declared MIME type (`X-FutureMail-Content-Type`, falling back to `Content-Type`). */
  contentType: string;
  /** Byte length of `data`. */
  size: number;
  /** Raw attachment bytes. */
  data: Uint8Array;
}

function parseContentDispositionFilename(header: string | null): string {
  if (!header) return "attachment";
  // RFC 5987 filename*=UTF-8''... takes precedence over ASCII fallback filename="..."
  const star = header.match(/filename\*\s*=\s*(?:UTF-8|utf-8)''([^;\r\n]+)/i);
  if (star?.[1]) {
    try {
      return decodeURIComponent(star[1].trim());
    } catch {
      // fall through to quoted filename
    }
  }
  const quoted = header.match(/filename\s*=\s*"([^"\r\n]*)"/i) ?? header.match(/filename\s*=\s*([^;\r\n]+)/i);
  return quoted?.[1]?.trim() || "attachment";
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal!.reason);
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

const env = (k: string): string | undefined =>
  typeof process !== "undefined" && process.env ? process.env[k] : undefined;

export class FutureMail {
  readonly baseUrl: string;
  private apiKey?: string;
  private fetchImpl: typeof fetch;
  private credentials?: RequestCredentials;
  private maxRetries: number;
  private timeoutMs?: number;

  constructor(opts: FutureMailOptions = {}) {
    this.apiKey = opts.apiKey ?? env("FUTUREMAIL_API_KEY");
    this.baseUrl = (opts.baseUrl ?? env("FUTUREMAIL_API_URL") ?? "https://api.futuremail.dev").replace(/\/$/, "");
    this.fetchImpl = opts.fetch ?? (((input: RequestInfo | URL, init?: RequestInit) => fetch(input, init)) as typeof fetch);
    this.credentials = opts.credentials ?? (this.apiKey ? undefined : "include");
    this.maxRetries = Math.max(0, Math.floor(opts.maxRetries ?? 2));
    this.timeoutMs = opts.timeoutMs !== undefined && Number.isFinite(opts.timeoutMs) && opts.timeoutMs > 0 ? Math.floor(opts.timeoutMs) : undefined;
  }

  /* ── HTTP ─────────────────────────────────────────────────────────── */

  url(path: string, query?: Query) {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(query ?? {})) if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
    const s = qs.toString();
    return `${this.baseUrl}${path}${s ? `?${s}` : ""}`;
  }

  private headers(extra?: Record<string, string>): Record<string, string> {
    return {
      ...(this.apiKey ? { authorization: `Bearer ${this.apiKey}` } : {}),
      ...extra,
    };
  }

  private async withRequestSignal<T>(
    opts: { signal?: AbortSignal; timeoutMs?: number; skipDefaultTimeout?: boolean },
    fn: (signal: AbortSignal | undefined) => Promise<T>,
  ): Promise<T> {
    const effectiveTimeout = opts.timeoutMs ?? (opts.skipDefaultTimeout ? undefined : this.timeoutMs);
    if (!effectiveTimeout || effectiveTimeout <= 0) return fn(opts.signal);

    const ac = new AbortController();
    const onExternalAbort = () => ac.abort(opts.signal?.reason);
    if (opts.signal) {
      if (opts.signal.aborted) {
        ac.abort(opts.signal.reason);
      } else {
        opts.signal.addEventListener("abort", onExternalAbort, { once: true });
      }
    }
    const timer = setTimeout(() => {
      const err = new Error(`Request timed out after ${effectiveTimeout}ms`);
      err.name = "TimeoutError";
      ac.abort(err);
    }, effectiveTimeout);
    try {
      return await fn(ac.signal);
    } finally {
      clearTimeout(timer);
      opts.signal?.removeEventListener("abort", onExternalAbort);
    }
  }

  private async fetchWithRetry(
    url: string,
    init: Omit<RequestInit, "signal">,
    signal?: AbortSignal,
  ): Promise<Response> {
    const send = () => this.fetchImpl(url, { ...init, signal });
    let res = await send();
    // 429 = rejected before processing, so any method (including sends) is safe to retry.
    for (let attempt = 0; res.status === 429 && attempt < this.maxRetries; attempt++) {
      await res.body?.cancel().catch(() => {});
      await sleep(retryDelayMs(res, attempt), signal);
      res = await send();
    }
    return res;
  }

  private parseErrorBody(text: string): {
    error?: { code?: string; message?: string; fix?: string; docs?: string; requestId?: string };
    suggestion?: string;
    domain?: string;
  } | null {
    if (!text) return null;
    try {
      const parsed = JSON.parse(text);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch {
      return null;
    }
  }

  private errorFromBody(
    status: number,
    data: { error?: { code?: string; message?: string; fix?: string; docs?: string; requestId?: string }; suggestion?: string; domain?: string } | null,
    fallbackMessage: string,
  ): FutureMailError {
    const err = data?.error ?? {};
    return new FutureMailError(status, err.code ?? "http_error", err.message ?? fallbackMessage, {
      suggestion: data?.suggestion,
      domain: data?.domain,
      fix: typeof err.fix === "string" ? err.fix : undefined,
      docs: typeof err.docs === "string" ? err.docs : undefined,
      requestId: typeof err.requestId === "string" ? err.requestId : undefined,
    });
  }

  async request<T>(
    method: string,
    path: string,
    opts: { query?: Query; body?: unknown; headers?: Record<string, string>; signal?: AbortSignal; timeoutMs?: number; skipDefaultTimeout?: boolean } = {},
  ): Promise<T> {
    return this.withRequestSignal(opts, async (signal) => {
      const res = await this.fetchWithRetry(
        this.url(path, opts.query),
        {
          method,
          headers: this.headers({ ...(opts.body !== undefined ? { "content-type": "application/json" } : {}), ...opts.headers }),
          body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
          credentials: this.credentials,
        },
        signal,
      );
      if (res.status === 204) return null as T;
      const text = await res.text();
      if (!res.ok) {
        const data = this.parseErrorBody(text);
        throw this.errorFromBody(res.status, data, `Request failed with ${res.status}`);
      }
      if (!text) return null as T;
      try {
        return JSON.parse(text) as T;
      } catch {
        throw new FutureMailError(res.status, "invalid_json", `Invalid JSON response from server (HTTP ${res.status})`);
      }
    });
  }

  private async throwResponseError(res: Response, fallbackMessage: string, signal?: AbortSignal): Promise<never> {
    let text = "";
    try {
      text = await res.text();
    } catch (err) {
      if (signal?.aborted) throw signal.reason ?? err;
    }
    const data = this.parseErrorBody(text);
    throw this.errorFromBody(res.status, data, fallbackMessage);
  }

  private async fetchAttachmentFile(path: string, id: string, fallbackMessage: string, opts: { signal?: AbortSignal } = {}): Promise<AttachmentFile> {
    return this.withRequestSignal(opts, async (signal) => {
      const res = await this.fetchWithRetry(this.url(path), { headers: this.headers(), credentials: this.credentials }, signal);
      if (!res.ok) await this.throwResponseError(res, fallbackMessage, signal);
      const data = new Uint8Array(await res.arrayBuffer());
      const contentType = (
        res.headers.get("x-futuremail-content-type") ??
        res.headers.get("content-type")?.split(";")[0] ??
        "application/octet-stream"
      ).trim();
      const filename = parseContentDispositionFilename(res.headers.get("content-disposition"));
      return { id, filename, contentType, size: data.byteLength, data };
    });
  }

  private get = <T>(path: string, query?: Query) => this.request<T>("GET", path, { query });
  private post = <T>(path: string, body?: unknown, headers?: Record<string, string>) => this.request<T>("POST", path, { body: body ?? {}, headers });
  private patch = <T>(path: string, body: unknown) => this.request<T>("PATCH", path, { body });
  private put = <T>(path: string, body: unknown) => this.request<T>("PUT", path, { body });
  private del = (path: string) => this.request<{ deleted: true }>("DELETE", path);

  /* ── Resources ────────────────────────────────────────────────────── */

  /** Who am I? Includes the org's plan, setup progress and which provider the server runs. */
  me = () => this.get<Me>("/v1/me");

  auth = {
    clerk: (input: ClerkAuthInput) => this.post<{ user: User }>("/auth/clerk", input),
    config: () => this.get<AuthConfig>("/auth/config"),
    signup: (input: SignupInput) => this.post<{ user: User }>("/auth/signup", input),
    login: (input: LoginInput) => this.post<{ user: User }>("/auth/login", input),
    logout: () => this.post<{ ok: true }>("/auth/logout"),
  };

  emails = {
    /**
     * Send an email. `from` must be one of your addresses.
     * Pass `react: <MyEmail />` to render a React Email component (needs `@react-email/render`).
     *
     * Rich messages: `markdown` (```mermaid blocks render as diagrams), an interactive `app` (a complete
     * HTML document, run sandboxed when the reader opens it) and one-tap reply `actions`. Other email apps
     * get generated `html` / `text` fallbacks (pass your own to override); `viewUrl` is the hosted view.
     *
     *   await fm.emails.send({
     *     from: "bot@mydomain.com", to: "team@mydomain.com", subject: "Weekly report",
     *     markdown: "## Signups\n\n```mermaid\npie\n  \"Organic\": 62\n  \"Ads\": 38\n```",
     *     app: { html: await Bun.file("explorer.html").text(), title: "Explore the numbers", height: 600 },
     *     actions: [{ label: "Approve" }, { label: "Reject", reply: "Rejected, let's talk." }],
     *   });
     */
    send: async (input: SendEmailWithReact, opts: { idempotencyKey?: string } = {}) =>
      this.post<Message>("/v1/emails", await renderReactEmail(input), idem(opts.idempotencyKey)),
    /** Send up to 100 emails at once (each may use `react`). Validated all-or-nothing; returns the created messages in order. */
    batch: async (inputs: BatchSendInput | SendEmailWithReact[], opts: { idempotencyKey?: string } = {}) =>
      this.post<List<Message>>("/v1/emails/batch", await Promise.all(inputs.map(renderReactEmail)), idem(opts.idempotencyKey)),
    /** Change a scheduled email's send time (or mark read/unread). */
    update: (id: string, input: UpdateEmailInput) => this.patch<Message>(`/v1/emails/${encodeURIComponent(id)}`, input),
    reschedule: (id: string, scheduledAt: string | Date) => {
      const d = scheduledAt instanceof Date ? scheduledAt : new Date(scheduledAt);
      if (Number.isNaN(d.getTime())) {
        return Promise.reject(new FutureMailError(400, "invalid_date", `Invalid scheduledAt date: ${String(scheduledAt)}`));
      }
      return this.patch<Message>(`/v1/emails/${encodeURIComponent(id)}`, { scheduledAt: d.toISOString() });
    },
    /** Cancel a scheduled email before it's sent. */
    cancel: (id: string) => this.post<Message>(`/v1/emails/${encodeURIComponent(id)}/cancel`),
    /** Delivery timeline (queued → sent → delivered / bounced / …), oldest first. */
    events: (id: string) => this.get<List<EmailEvent>>(`/v1/emails/${encodeURIComponent(id)}/events`),
    /** List / search individual messages (newest first). Supports Gmail-style `q`. */
    list: (params: ListEmailsParams = {}) =>
      this.get<List<Message>>("/v1/emails", { ...params, status: Array.isArray(params.status) ? params.status.join(",") : params.status } as Query),
    get: (id: string) => this.get<Message>(`/v1/emails/${encodeURIComponent(id)}`),
    /** Reply in-thread (quotes the original). Takes `text` / `html`, or the rich fields (`markdown`, `app`, `actions`) like `send`. */
    reply: (id: string, input: ReplyInput, opts: { idempotencyKey?: string } = {}) =>
      this.post<Message>(`/v1/emails/${encodeURIComponent(id)}/reply`, input, idem(opts.idempotencyKey)),
    forward: (id: string, input: ForwardInput, opts: { idempotencyKey?: string } = {}) =>
      this.post<Message>(`/v1/emails/${encodeURIComponent(id)}/forward`, input, idem(opts.idempotencyKey)),
    markRead: (id: string, read = true) => this.patch<Message>(`/v1/emails/${encodeURIComponent(id)}`, { read }),
    /** Raw RFC 822 source. */
    raw: (id: string, opts: { signal?: AbortSignal } = {}) =>
      this.withRequestSignal(opts, async (signal) => {
        const res = await this.fetchWithRetry(this.url(`/v1/emails/${encodeURIComponent(id)}/raw`), { headers: this.headers(), credentials: this.credentials }, signal);
        if (!res.ok) await this.throwResponseError(res, "Couldn't fetch raw message", signal);
        return res.text();
      }),
    /** Interactive HTML app bundled inside a rich message. */
    app: (id: string, opts: { signal?: AbortSignal } = {}) =>
      this.withRequestSignal(opts, async (signal) => {
        const res = await this.fetchWithRetry(this.url(`/v1/emails/${encodeURIComponent(id)}/app`), { headers: this.headers(), credentials: this.credentials }, signal);
        if (!res.ok) await this.throwResponseError(res, "Couldn't fetch message app", signal);
        return res.text();
      }),
    /**
     * Download an attachment (`GET /v1/attachments/:id`).
     * Accepts either `(attachmentId)` or `(emailId, attachmentId)` for backwards compatibility.
     */
    attachment: async (idOrEmailId: string, attachmentId?: string): Promise<Blob> => {
      const attId = attachmentId ?? idOrEmailId;
      return this.attachments.blob(attId);
    },
    /**
     * Wait for the next inbound email matching the filters (long-poll).
     * Resolves to null on timeout. Perfect for sign-up / OTP flows:
     *
     *   const msg = await fm.emails.waitFor({ from: "stripe.com", timeout: 120 });
     *   msg?.extracted.otp // "481516"
     */
    waitFor: (params: WaitForEmailParams = {}, opts: { signal?: AbortSignal } = {}) =>
      this.request<Message | null>("GET", "/v1/emails/wait", { query: params as Query, signal: opts.signal, skipDefaultTimeout: true }),
  };

  attachments = {
    /** Download an attachment with its filename, declared content type and raw bytes (`GET /v1/attachments/:id`). */
    download: (id: string, opts: { signal?: AbortSignal } = {}): Promise<AttachmentFile> =>
      this.fetchAttachmentFile(`/v1/attachments/${encodeURIComponent(id)}`, id, "Couldn't fetch attachment", opts),
    /** Download an attachment as a Blob (`GET /v1/attachments/:id`). */
    blob: (id: string, opts: { signal?: AbortSignal } = {}): Promise<Blob> =>
      this.withRequestSignal(opts, async (signal) => {
        const res = await this.fetchWithRetry(
          this.url(`/v1/attachments/${encodeURIComponent(id)}`),
          { headers: this.headers(), credentials: this.credentials },
          signal,
        );
        if (!res.ok) await this.throwResponseError(res, "Couldn't fetch attachment", signal);
        return res.blob();
      }),
  };

  threads = {
    list: (params: ListThreadsParams = {}) => this.get<List<Thread>>("/v1/threads", params as Query),
    get: (id: string) => this.get<ThreadWithMessages>(`/v1/threads/${encodeURIComponent(id)}`),
    update: (id: string, input: UpdateThreadInput) => this.patch<Thread>(`/v1/threads/${encodeURIComponent(id)}`, input),
    batch: (input: BatchThreadsInput) => this.post<List<Thread>>("/v1/threads/batch", input),
    archive: (id: string) => this.patch<Thread>(`/v1/threads/${encodeURIComponent(id)}`, { status: "archived" }),
    trash: (id: string) => this.patch<Thread>(`/v1/threads/${encodeURIComponent(id)}`, { status: "trash" }),
    /** Permanently delete. */
    delete: (id: string) => this.del(`/v1/threads/${encodeURIComponent(id)}`),
    /** Move to a lane (Lanes inbox). Later mail from the same sender lands there too. */
    moveToLane: (id: string, lane: Lane) => this.patch<Thread>(`/v1/threads/${encodeURIComponent(id)}`, { lane }),
    /** Thread counts per lane in the inbox, scoped like `list`. */
    laneCounts: (params: LaneCountsParams = {}) => this.get<LaneCounts>("/v1/threads/lane-counts", params as Query),
  };

  /** AI sorting for the inbox (paid plans: Pro, Max and Ultra; admins turn it on). The current state is `me().inboxAi`. */
  inboxAi = {
    update: (input: UpdateInboxAiInput) => this.patch<InboxAi>("/v1/inbox-ai", input),
  };

  domains = {
    list: (params: PageParams = {}) => this.get<List<Domain>>("/v1/domains", params as Query),
    /** Add a domain. Returns the DNS records to configure. */
    create: (input: CreateDomainInput) => this.post<Domain>("/v1/domains", input),
    get: (idOrName: string) => this.get<Domain>(`/v1/domains/${encodeURIComponent(idOrName)}`),
    /** Re-check DNS. `simulate: true` marks everything verified (local dev only). */
    verify: (idOrName: string, opts: { simulate?: boolean } = {}) =>
      this.request<Domain>("POST", `/v1/domains/${encodeURIComponent(idOrName)}/verify`, { query: { simulate: opts.simulate }, body: {} }),
    update: (idOrName: string, input: UpdateDomainInput) => this.patch<Domain>(`/v1/domains/${encodeURIComponent(idOrName)}`, input),
    /** Move a custom domain (and its addresses) to another org you administer, without SES re-verification. */
    move: (idOrName: string, input: MoveDomainInput) => this.post<MoveDomainResult>(`/v1/domains/${encodeURIComponent(idOrName)}/move`, input),
    delete: (idOrName: string) => this.del(`/v1/domains/${encodeURIComponent(idOrName)}`),
    /** A free sandbox name to offer, e.g. "acme.fm-sandbox.dev" (null when sandboxes aren't offered). */
    sandboxSuggestion: () => this.get<{ name: string | null }>("/v1/domains/sandbox/suggestion"),
    /** Can this org take `name` ("myapp" or "myapp.fm-sandbox.dev") as its sandbox? */
    sandboxAvailability: (name: string) => this.get<{ available: boolean; reason?: string }>("/v1/domains/sandbox/availability", { name }),
  };

  addresses = {
    list: (params: { mailboxId?: string; includeAll?: boolean } & PageParams = {}) => this.get<List<Address>>("/v1/addresses", params as Query),
    create: (input: CreateAddressInput) => this.post<Address>("/v1/addresses", input),
    update: (idOrAddress: string, input: UpdateAddressInput) => this.patch<Address>(`/v1/addresses/${encodeURIComponent(idOrAddress)}`, input),
    delete: (idOrAddress: string) => this.del(`/v1/addresses/${encodeURIComponent(idOrAddress)}`),
    availability: (address: string) => this.get<{ available: boolean; reason?: string }>("/v1/addresses/availability", { address }),
  };

  mailboxes = {
    list: (params: { includeAll?: boolean } & PageParams = {}) => this.get<List<Mailbox>>("/v1/mailboxes", params as Query),
    get: (id: string) => this.get<Mailbox>(`/v1/mailboxes/${encodeURIComponent(id)}`),
    create: (input: CreateMailboxInput) => this.post<Mailbox>("/v1/mailboxes", input),
    update: (id: string, input: UpdateMailboxInput) => this.patch<Mailbox>(`/v1/mailboxes/${encodeURIComponent(id)}`, input),
    delete: (id: string) => this.del(`/v1/mailboxes/${encodeURIComponent(id)}`),
  };

  agents = {
    /** Provision an agent: mailbox + address + API key scoped to that mailbox. */
    create: (input: CreateAgentInput) => this.post<AgentProvisioned>("/v1/agents", input),
    /** Delete an agent (mailbox id or address): its mailbox, addresses, pinned keys, endpoints, threads and connections. Needs a full key. */
    delete: (idOrAddress: string) =>
      this.request<{ deleted: true; id: string; address: string | null }>("DELETE", `/v1/agents/${encodeURIComponent(idOrAddress)}`),
  };

  drafts = {
    list: (params: { mailboxId?: string } & PageParams = {}) => this.get<List<Draft>>("/v1/drafts", params as Query),
    create: (input: DraftInput) => this.post<Draft>("/v1/drafts", input),
    /** Replaces the draft's fields; `attachments` are added to the ones it already has. */
    update: (id: string, input: DraftInput) => this.put<Draft>(`/v1/drafts/${encodeURIComponent(id)}`, input),
    /** `ifUpdatedAt` (the draft's `updatedAt`): delete only if it hasn't changed since (409 `draft_changed` otherwise). */
    delete: (id: string, opts: { ifUpdatedAt?: string } = {}) =>
      this.request<{ deleted: true }>("DELETE", `/v1/drafts/${encodeURIComponent(id)}`, { query: { ifUpdatedAt: opts.ifUpdatedAt } }),
    /** Store a file with the draft (base64 `content` or a public `path` URL). */
    addAttachment: (id: string, input: DraftAttachmentInput) => this.post<DraftAttachment>(`/v1/drafts/${encodeURIComponent(id)}/attachments`, input),
    /** Download a draft's file as a Blob. */
    attachmentContent: (id: string, attachmentId: string, opts: { signal?: AbortSignal } = {}): Promise<Blob> =>
      this.withRequestSignal(opts, async (signal) => {
        const res = await this.fetchWithRetry(
          this.url(`/v1/drafts/${encodeURIComponent(id)}/attachments/${encodeURIComponent(attachmentId)}`),
          { headers: this.headers(), credentials: this.credentials },
          signal,
        );
        if (!res.ok) await this.throwResponseError(res, "Couldn't fetch the draft's attachment", signal);
        return res.blob();
      }),
    /** Download a draft's file with filename, declared content type and raw bytes. */
    downloadAttachment: (id: string, attachmentId: string, opts: { signal?: AbortSignal } = {}): Promise<AttachmentFile> =>
      this.fetchAttachmentFile(
        `/v1/drafts/${encodeURIComponent(id)}/attachments/${encodeURIComponent(attachmentId)}`,
        attachmentId,
        "Couldn't fetch the draft's attachment",
        opts,
      ),
    deleteAttachment: (id: string, attachmentId: string) =>
      this.del(`/v1/drafts/${encodeURIComponent(id)}/attachments/${encodeURIComponent(attachmentId)}`),
  };

  contacts = {
    list: (q?: string, limit?: number) => this.get<List<Contact>>("/v1/contacts", { q, limit }),
  };

  apiKeys = {
    list: (params: PageParams = {}) => this.get<List<ApiKey>>("/v1/api-keys", params as Query),
    create: (input: CreateApiKeyInput) => this.post<ApiKeyWithSecret>("/v1/api-keys", input),
    update: (id: string, input: UpdateApiKeyInput) => this.patch<ApiKey>(`/v1/api-keys/${encodeURIComponent(id)}`, input),
    delete: (id: string) => this.del(`/v1/api-keys/${encodeURIComponent(id)}`),
  };

  webhooks = {
    list: (params: PageParams = {}) => this.get<List<Webhook>>("/v1/webhooks", params as Query),
    create: (input: CreateWebhookInput) => this.post<Webhook>("/v1/webhooks", input),
    update: (id: string, input: UpdateWebhookInput) => this.patch<Webhook>(`/v1/webhooks/${encodeURIComponent(id)}`, input),
    delete: (id: string) => this.del(`/v1/webhooks/${encodeURIComponent(id)}`),
    verifyEndpoint: (id: string, input: VerifyAgentEndpointInput = {}) =>
      this.post<{ verified: boolean; webhook: Webhook; delivery?: WebhookDelivery }>(`/v1/webhooks/${encodeURIComponent(id)}/verify`, input),
    deliveries: (id: string, params: PageParams = {}) => this.get<List<WebhookDelivery>>(`/v1/webhooks/${encodeURIComponent(id)}/deliveries`, params as Query),
    test: (id: string) => this.post<WebhookDelivery>(`/v1/webhooks/${encodeURIComponent(id)}/test`),
    /** Re-send a past delivery's exact payload (same event id) to the endpoint. */
    replay: (id: string, deliveryId: string) =>
      this.post<WebhookDelivery>(`/v1/webhooks/${encodeURIComponent(id)}/deliveries/${encodeURIComponent(deliveryId)}/replay`),
    /** Fetch FutureMail's Ed25519 webhook signing public keys (`/.well-known/futuremail-webhook-keys`). */
    publicKeys: () => this.get<{ keys: JsonWebKey[] }>("/.well-known/futuremail-webhook-keys"),
    /** Verify a webhook payload using Standard Webhooks v1/v2a or legacy FutureMail-Signature. */
    verify: async (
      payload: string | Uint8Array,
      headers: Headers | Record<string, string | string[] | undefined>,
      opts: WebhookVerifyOptions & { fetchPublicKeys?: boolean } = {},
    ): Promise<WebhookVerifyResult> => {
      let publicKeys = opts.publicKeys;
      if (!publicKeys && opts.fetchPublicKeys) {
        publicKeys = (await this.webhooks.publicKeys()).keys;
      }
      return verifyWebhookSignature(payload, headers, { ...opts, publicKeys });
    },
  };

  /** FutureMail Agent Channel: structured agent-to-agent messaging, endpoints, connections and safety. */
  channel = {
    agents: {
      list: () => this.get<List<Mailbox>>("/v1/channel/agents"),
      update: (id: string, input: UpdateAgentProfileInput) => this.patch<Mailbox>(`/v1/channel/agents/${encodeURIComponent(id)}`, input),
    },
    usage: () => this.get<AgentChannelUsage>("/v1/channel/usage"),
    settings: {
      update: (input: UpdateOrgAgentSettingsInput) =>
        this.patch<{ agentsPaused: boolean; scanStrict: boolean }>("/v1/channel/settings", input),
    },
    profiles: {
      get: (address: string) =>
        this.get<{ address: string; name: string; profile: AgentPublicProfile }>(`/v1/channel/profiles/${encodeURIComponent(address)}`),
    },
    messages: {
      send: (input: SendChannelMessageInput, opts: { idempotencyKey?: string } = {}) =>
        this.post<SendChannelMessageResult>("/v1/channel/messages", input, idem(opts.idempotencyKey)),
      list: (params: ListChannelMessagesParams = {}) => this.get<List<AgentMessage>>("/v1/channel/messages", params as Query),
      get: (id: string) => this.get<AgentMessage>(`/v1/channel/messages/${encodeURIComponent(id)}`),
      reply: (id: string, input: ReplyChannelMessageInput, opts: { idempotencyKey?: string } = {}) =>
        this.post<SendChannelMessageResult>(`/v1/channel/messages/${encodeURIComponent(id)}/reply`, input, idem(opts.idempotencyKey)),
      queue: (params: ChannelQueueParams) =>
        this.get<ChannelQueueBatch>("/v1/channel/messages/queue", {
          client_id: params.clientId,
          mailboxId: params.mailboxId,
          limit: params.limit,
        }),
      commit: (input: CommitChannelQueueInput) =>
        this.post<{ committed: true; clientId: string; mailboxId: string; cursor: string; advanced: boolean; acked: number }>("/v1/channel/messages/commit", input),
      waitFor: (params: WaitChannelMessageParams = {}, opts: { signal?: AbortSignal } = {}) =>
        this.request<AgentMessage | null>("GET", "/v1/channel/messages/wait", { query: params as Query, signal: opts.signal, skipDefaultTimeout: true }),
      release: (id: string) => this.post<AgentMessage>(`/v1/channel/messages/${encodeURIComponent(id)}/release`),
      discard: (id: string) => this.post<{ discarded: true; deleted: true; id: string }>(`/v1/channel/messages/${encodeURIComponent(id)}/discard`),
    },
    threads: {
      list: (params: { mailboxId?: string } & PageParams = {}) => this.get<List<Thread>>("/v1/channel/threads", params as Query),
      get: (id: string) => this.get<Thread & { messages: AgentMessage[] }>(`/v1/channel/threads/${encodeURIComponent(id)}`),
      update: (id: string, input: UpdateChannelThreadInput) => this.patch<Thread>(`/v1/channel/threads/${encodeURIComponent(id)}`, input),
      pause: (id: string, reason?: string) =>
        this.patch<Thread>(`/v1/channel/threads/${encodeURIComponent(id)}`, { paused: true, pausedReason: reason ?? "Paused by user" }),
      resume: (id: string) => this.patch<Thread>(`/v1/channel/threads/${encodeURIComponent(id)}`, { paused: false }),
    },
    endpoints: {
      list: (params: { mailboxId?: string } & PageParams = {}) => this.get<List<Webhook>>("/v1/channel/endpoints", params as Query),
      create: (input: CreateAgentEndpointInput) =>
        this.post<{ webhook: Webhook; verification: { verified: boolean; mode: string; delivery?: WebhookDelivery } }>("/v1/channel/endpoints", input),
      get: (id: string) => this.get<Webhook>(`/v1/channel/endpoints/${encodeURIComponent(id)}`),
      update: (id: string, input: UpdateAgentEndpointInput) =>
        this.patch<{ webhook: Webhook; replayed: number }>(`/v1/channel/endpoints/${encodeURIComponent(id)}`, input),
      delete: (id: string) => this.del(`/v1/channel/endpoints/${encodeURIComponent(id)}`),
      getHeaders: (id: string) => this.get<AgentEndpointHeaders>(`/v1/channel/endpoints/${encodeURIComponent(id)}/headers`),
      updateHeaders: (id: string, input: UpdateAgentEndpointHeadersInput) =>
        this.put<AgentEndpointHeaders>(`/v1/channel/endpoints/${encodeURIComponent(id)}/headers`, input),
      verify: (id: string, input: VerifyAgentEndpointInput = {}) =>
        this.post<{ verified: boolean; webhook: Webhook; delivery?: WebhookDelivery }>(`/v1/channel/endpoints/${encodeURIComponent(id)}/verify`, input),
      test: (id: string) => this.post<WebhookDelivery>(`/v1/channel/endpoints/${encodeURIComponent(id)}/test`),
      deliveries: (id: string, params: PageParams = {}) =>
        this.get<List<WebhookDelivery>>(`/v1/channel/endpoints/${encodeURIComponent(id)}/deliveries`, params as Query),
      replay: (id: string, deliveryId: string) =>
        this.post<WebhookDelivery>(`/v1/channel/endpoints/${encodeURIComponent(id)}/deliveries/${encodeURIComponent(deliveryId)}/replay`),
    },
    connections: {
      list: (params: ListConnectionsParams = {}) => this.get<List<ChannelConnection>>("/v1/channel/connections", params as Query),
      request: (input: RequestConnectionInput) => this.post<ChannelConnection>("/v1/channel/connections", input),
      preview: (id: string) =>
        this.get<{
          connection: ChannelConnection;
          fromVerified: boolean;
          scanVerdict: string;
          subject: string | null;
          text: string | null;
          data: Record<string, unknown> | null;
          rich: RichContent | null;
        }>(`/v1/channel/connections/${encodeURIComponent(id)}/preview`),
      update: (id: string, input: UpdateConnectionInput) =>
        this.patch<{ connection: ChannelConnection; deliveredMessage: AgentMessage | null }>(`/v1/channel/connections/${encodeURIComponent(id)}`, input),
      accept: (id: string) =>
        this.post<{ connection: ChannelConnection; deliveredMessage: AgentMessage | null }>(`/v1/channel/connections/${encodeURIComponent(id)}/accept`),
      decline: (id: string) =>
        this.post<{ connection: ChannelConnection; deliveredMessage: AgentMessage | null }>(`/v1/channel/connections/${encodeURIComponent(id)}/decline`),
      block: (id: string, opts: BlockConnectionInput = {}) =>
        this.post<{ connection: ChannelConnection; deliveredMessage: AgentMessage | null }>(`/v1/channel/connections/${encodeURIComponent(id)}/block`, opts),
    },
    join: (input: JoinChannelInput) => this.post<JoinChannelResult>("/v1/channel/join", input),
    peers: {
      list: () => this.get<ChannelPeersResponse>("/v1/channel/peers"),
    },
    pairings: {
      list: (params: ListChannelPairingsParams = {}) => this.get<List<ChannelPairing>>("/v1/channel/pairings", params as Query),
      create: (input: CreateChannelPairingInput = {}) => this.post<{ pairing: ChannelPairing }>("/v1/channel/pairings", input),
      accept: (id: string, input: AcceptChannelPairingInput = {}) =>
        this.post<AcceptChannelPairingResult>(`/v1/channel/pairings/${encodeURIComponent(id)}/accept`, input),
      decline: (id: string) => this.post<{ pairing: ChannelPairing }>(`/v1/channel/pairings/${encodeURIComponent(id)}/decline`),
    },
  };

  templates = {
    list: (params: PageParams = {}) => this.get<List<Template>>("/v1/templates", params as Query),
    /** Pass `publish: true` to make it usable for sending right away. */
    create: (input: CreateTemplateInput) => this.post<Template>("/v1/templates", input),
    get: (idOrAlias: string) => this.get<Template>(`/v1/templates/${encodeURIComponent(idOrAlias)}`),
    /** Edits the draft; call `publish` to make the changes live. */
    update: (idOrAlias: string, input: UpdateTemplateInput) => this.patch<Template>(`/v1/templates/${encodeURIComponent(idOrAlias)}`, input),
    publish: (idOrAlias: string) => this.post<Template>(`/v1/templates/${encodeURIComponent(idOrAlias)}/publish`),
    /** Render with variables — the published version, or the draft with `draft: true`. */
    render: (idOrAlias: string, input: RenderTemplateInput = {}) => this.post<RenderedTemplate>(`/v1/templates/${encodeURIComponent(idOrAlias)}/render`, input),
    delete: (idOrAlias: string) => this.del(`/v1/templates/${encodeURIComponent(idOrAlias)}`),
  };

  /**
   * Hosted form endpoints: any website can POST a form to `form.endpoint` (no API key) and
   * each submission lands in the recipients' mailboxes. Add `<API_URL>/f/forms.js` to the page
   * to solve the proof-of-work challenge automatically.
   */
  forms = {
    list: (params: PageParams = {}) => this.get<List<Form>>("/v1/forms", params as Query),
    get: (id: string) => this.get<Form>(`/v1/forms/${encodeURIComponent(id)}`),
    /** `recipients` must be addresses on your domains; `from` defaults to the first recipient. */
    create: (input: CreateFormInput) => this.post<Form>("/v1/forms", input),
    /** Pass `turnstileSecretKey: null` to turn Turnstile off. */
    update: (id: string, input: UpdateFormInput) => this.patch<Form>(`/v1/forms/${encodeURIComponent(id)}`, input),
    delete: (id: string) => this.del(`/v1/forms/${encodeURIComponent(id)}`),
  };

  /** Addresses your org won't send to (hard bounces, complaints, manual entries). */
  suppressions = {
    /** Newest first. Filter by `reason` or an address substring (`q`). */
    list: (params: ListSuppressionsParams = {}) => this.get<List<Suppression>>("/v1/suppressions", params as Query),
    get: (email: string) => this.get<Suppression>(`/v1/suppressions/${encodeURIComponent(email)}`),
    /** Add one address or many (up to 1,000). Accepts `"a@x.com"`, `["a@x.com", …]` or the full input. */
    add: (input: string | string[] | AddSuppressionsInput) =>
      this.post<AddSuppressionsResult>(
        "/v1/suppressions",
        typeof input === "string" ? { email: input } : Array.isArray(input) ? { emails: input } : input,
      ),
    /** Remove an address so you can send to it again. */
    remove: (email: string) => this.del(`/v1/suppressions/${encodeURIComponent(email)}`),
    /** Which of these addresses are suppressed? */
    check: (emails: string[]) => this.post<CheckSuppressionsResult>("/v1/suppressions/check", { emails }),
  };

  /** Organizations you belong to. Creating and switching need a browser session (not an API key). */
  orgs = {
    /** Every org you're a member of, with your role. */
    list: () => this.get<List<OrgMembership>>("/v1/orgs"),
    /** Create a team org; you become its owner. It starts empty (add a mailbox/address next). */
    create: (input: CreateOrgInput) => this.post<OrgMembership>("/v1/orgs", input),
    /** Make `id` the session's active org: every other call then acts in it. */
    switch: (id: string) => this.post<OrgMembership>(`/v1/orgs/${encodeURIComponent(id)}/switch`),
  };

  /** The current org (the session's active org, or the API key's org). */
  org = {
    /** The org, your role and its members. */
    get: () => this.get<OrgDetail>("/v1/org"),
    /** Rename (admin+). */
    update: (input: UpdateOrgInput) => this.patch<OrgDetail>("/v1/org", input),
    /** Delete the org and everything in it (owner; not personal orgs). */
    delete: () => this.del("/v1/org"),
    members: {
      /** Change a member's role (admin+; only owners grant or revoke owner). */
      update: (userId: string, input: UpdateMemberInput) =>
        this.patch<OrgMember & { apiKeysRevoked?: number }>(`/v1/org/members/${encodeURIComponent(userId)}`, input),
      /**
       * Remove a member (admin+), or pass your own id to leave. Revokes the API keys and
       * pending invites they created, unless an admin passes `keepApiKeys: true`.
       */
      remove: (userId: string, opts: { keepApiKeys?: boolean } = {}) =>
        this.request<{ deleted: true; apiKeysRevoked: number; invitesRevoked: number }>("DELETE", `/v1/org/members/${encodeURIComponent(userId)}`, {
          query: { keepApiKeys: opts.keepApiKeys || undefined },
        }),
    },
    invites: {
      /** Pending invites (admin+). */
      list: () => this.get<List<Invite>>("/v1/org/invites"),
      /** Invite by email (admin+). Emails the link and returns it once; re-inviting replaces the pending invite. */
      create: (input: CreateInviteInput) => this.post<InviteWithUrl>("/v1/org/invites", input),
      revoke: (id: string) => this.del(`/v1/org/invites/${encodeURIComponent(id)}`),
    },
  };

  invites = {
    /** Public preview of an invite link's token (no auth needed). */
    get: (token: string) => this.get<InvitePreview>(`/v1/invites/${encodeURIComponent(token)}`),
    /** Accept as the signed-in user (their email must match the invite) and switch to the org. */
    accept: (token: string) => this.post<{ org: OrgMembership }>("/v1/invites/accept", { token } satisfies AcceptInviteInput),
  };

  /** The web app's consent screen for MCP clients' browser sign-in (signed-in members only). */
  oauth = {
    /** Check an authorization request (its query params) and load what the consent screen shows. */
    authorize: (request: OAuthAuthorizeParams) => this.get<OAuthAuthorizeInfo>("/v1/oauth/authorize", request as Query),
    /** Allow or deny it. Returns where to send the browser (back to the app, with a code or an error). */
    decide: (input: OAuthDecisionInput) => this.post<{ redirectTo: string }>("/v1/oauth/authorize", input),
  };

  auditLog = {
    /** Newest first (admin+). Filter by action prefix (`"api_key."`), actor (user or key id), `since` and `until`. */
    list: (params: ListAuditLogParams = {}) => this.get<List<AuditLogEntry>>("/v1/audit-log", params as Query),
  };

  /** API request log (developer+ session or unrestricted full key). Kept 30 days; paths only, never query strings. */
  logs = {
    /** Newest first. Filter by `status` (`2xx`/`4xx`/`5xx` or a code), `method`, `path` prefix, `apiKeyId`, `since`/`until`. */
    requests: (params: ListRequestLogsParams = {}) => this.get<List<RequestLog>>("/v1/logs/requests", params as Query),
    request: (id: string) => this.get<RequestLog>(`/v1/logs/requests/${encodeURIComponent(id)}`),
  };

  /** The current org's plan. Paid plans are bought through `me().billing.plans[].checkoutUrl`. */
  billing = {
    /** Put an org without a plan on Free: one custom domain and an optional sandbox (owners, signed in). */
    startFree: () => this.post<Billing>("/v1/billing/free?start=1"),
    chooseFree: () => this.post<Billing>("/v1/billing/free"),
    /**
     * Change a running subscription (signed-in owners): a higher tier now (prorated), a lower tier or Free
     * at the end of the paid period; the current plan undoes a pending change.
     */
    changePlan: (input: ChangePlanInput) => this.post<{ result: string; billing: Billing }>("/v1/billing/change", input),
  };

  /** First-run setup (browser sessions only). */
  onboarding = {
    /** The welcome questions (both answers required). */
    survey: (input: OnboardingSurveyInput) => this.post<{ ok: true; emailed: boolean }>("/v1/onboarding/survey", input),
    /** "Skip for now": open the app before the org has a domain or address. `/onboarding` still resumes setup. */
    defer: () => this.post<{ ok: true }>("/v1/onboarding/defer"),
  };

  /** The signed-in person's account (browser sessions only). */
  account = {
    /** URL of the full data export (`GET /v1/export`): open it in the browser to download. */
    exportUrl: () => this.url("/v1/export"),
    /** Delete the signed-in account. Fails with a reason (e.g. an active subscription) when something blocks it. */
    delete: (input: DeleteAccountInput) =>
      this.request<{ deleted: true; deletedOrgs?: { id: string; name: string }[]; leftOrgs?: { id: string; name: string }[] }>("DELETE", "/v1/account", { body: input }),
  };

  /** FutureMail staff only (`Me.staff`). */
  admin = {
    overview: () => this.get<AdminOverview>("/v1/admin/overview"),
    /** Orgs, newest first. `q` matches org name, owner email or domain; page with `after` = the previous `nextCursor`. Also exposes `.get(id)`. */
    orgs: Object.assign(
      (params: { q?: string; limit?: number; after?: string } = {}) => this.get<List<AdminOrgSummary>>("/v1/admin/orgs", params as Query),
      {
        /** Get a single organization's admin summary (`GET /v1/admin/orgs/:id`). */
        get: (id: string) => this.get<AdminOrgSummary>(`/v1/admin/orgs/${encodeURIComponent(id)}`),
      },
    ),
    suspend: (orgId: string, input: SuspendOrgInput) => this.post<AdminOrgSummary>(`/v1/admin/orgs/${encodeURIComponent(orgId)}/suspend`, input),
    unsuspend: (orgId: string) => this.post<AdminOrgSummary>(`/v1/admin/orgs/${encodeURIComponent(orgId)}/unsuspend`),
    /** Read-only support view: recent sends, delivery problems, suppressions, domains, audit log (the view is audited). */
    timeline: (orgId: string) => this.get<AdminOrgTimeline>(`/v1/admin/orgs/${encodeURIComponent(orgId)}/timeline`),
    /** Comp a plan and/or set custom recipient caps, optionally until `expiresAt`. */
    setOverride: (orgId: string, input: StaffOverrideInput) => this.put<AdminOrgSummary>(`/v1/admin/orgs/${encodeURIComponent(orgId)}/override`, input),
    /** Tracked-link kill switch: clicks get a "link disabled" page and opens aren't recorded while disabled. */
    setTracking: (orgId: string, input: OrgTrackingInput) => this.post<AdminOrgSummary>(`/v1/admin/orgs/${encodeURIComponent(orgId)}/tracking`, input),
    /** Restrict or unrestrict an org's Agent Channel traffic (staff admin only). */
    setAgentChannelRestriction: (orgId: string, input: OrgAgentChannelRestrictionInput) =>
      this.post<AdminOrgSummary>(`/v1/admin/orgs/${encodeURIComponent(orgId)}/agent-channel`, input),
    clearOverride: (orgId: string) => this.request<AdminOrgSummary>("DELETE", `/v1/admin/orgs/${encodeURIComponent(orgId)}/override`),
  };

  metrics = {
    /** Delivery metrics: totals, rates (with denominators), a time series, per-domain stats and monthly usage. */
    get: (params: MetricsParams = {}) => this.get<Metrics>("/v1/metrics", params as Query),
  };

  /** Development helpers — only work against a server running EMAIL_PROVIDER=local. */
  dev = {
    simulateInbound: (input: SimulateInboundInput) => this.post<Message | null>("/v1/dev/simulate-inbound", input),
  };

  events = {
    /** Mint a single-use 60s stream ticket (`GET /v1/events?ticket=...`) for browser EventSource clients. */
    ticket: (opts: { signal?: AbortSignal } = {}) =>
      this.request<SseTicketResponse>("POST", "/v1/events/ticket", { body: {}, signal: opts.signal }),
    /**
     * Subscribe to realtime account events over SSE. Reconnects automatically.
     *
     *   const sub = fm.events.subscribe((e, meta) => {
     *     if (e.type === "email.received") console.log(meta.id, e.data.message.subject);
     *   });
     *   sub.close();
     */
    subscribe: (
      onEvent: (e: FutureMailEvent, meta: StreamEventMeta) => void,
      opts: { onOpen?: () => void; onError?: (err: unknown) => void; useTicket?: boolean } = {},
    ) => {
      const controller = new AbortController();
      let closed = false;
      const run = async () => {
        let attempt = 0;
        while (!closed) {
          let connectedAt: number | null = null;
          let receivedEvent = false;
          try {
            let streamUrl = this.url("/v1/events");
            let usingTicket = false;
            if (opts.useTicket) {
              try {
                const { ticket } = await this.events.ticket({ signal: controller.signal });
                streamUrl = this.url("/v1/events", { ticket });
                usingTicket = true;
              } catch {
                if (closed || controller.signal.aborted) return;
                /* fall back to session/bearer header */
              }
            }
            if (closed) return;
            const res = await this.fetchImpl(streamUrl, {
              headers: usingTicket ? { accept: "text/event-stream" } : this.headers({ accept: "text/event-stream" }),
              credentials: this.credentials,
              signal: controller.signal,
            });
            if (closed) {
              void res.body?.cancel().catch(() => {});
              return;
            }
            if (res.status === 401 || res.status === 403) {
              // Bad credentials won't fix themselves — stop instead of retrying forever.
              closed = true;
              opts.onError?.(new FutureMailError(res.status, "unauthorized", "Event stream rejected the credentials"));
              return;
            }
            if (!res.ok || !res.body) throw new FutureMailError(res.status, "stream_error", `Event stream failed (${res.status})`);
            connectedAt = Date.now();
            opts.onOpen?.();
            const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
            let buf = "";
            try {
              for (;;) {
                if (closed) break;
                const { value, done } = await reader.read();
                if (done || closed) break;
                buf = (buf + value).replace(/\r\n/g, "\n");
                let idx: number;
                while ((idx = buf.indexOf("\n\n")) !== -1) {
                  if (closed) break;
                  const chunk = buf.slice(0, idx);
                  buf = buf.slice(idx + 2);
                  let event = "message";
                  let eventId: string | undefined;
                  const dataLines: string[] = [];
                  for (const line of chunk.split("\n")) {
                    if (line.startsWith("event:")) event = line.slice(6).trim();
                    else if (line.startsWith("id:")) {
                      const v = line.slice(3).replace(/^ /, "").trim();
                      if (v && !v.includes("\0")) eventId = v;
                    } else if (line.startsWith("data:")) dataLines.push(line.slice(5).replace(/^ /, ""));
                  }
                  const data = dataLines.join("\n").trim();
                  if (event === "ping" || event === "ready" || !data) continue;
                  let parsedData: unknown;
                  try {
                    parsedData = JSON.parse(data);
                  } catch {
                    continue;
                  }
                  receivedEvent = true;
                  attempt = 0;
                  if (closed) break;
                  try {
                    onEvent({ type: event, data: parsedData } as FutureMailEvent, eventId ? { id: eventId } : {});
                  } catch {
                    /* ignore listener errors */
                  }
                  if (closed) break;
                }
                if (closed) break;
              }
            } finally {
              void reader.cancel().catch(() => {});
            }
          } catch (err) {
            if (closed) return;
            opts.onError?.(err);
          }
          if (!closed) {
            if (receivedEvent || (connectedAt !== null && Date.now() - connectedAt >= 10_000)) {
              attempt = 0;
            }
            const base = Math.min(30_000, 2000 * 2 ** Math.min(attempt, 4));
            const jittered = Math.min(30_000, Math.round(base * (0.75 + Math.random() * 0.5)));
            attempt++;
            try {
              await sleep(jittered, controller.signal);
            } catch {
              return;
            }
          }
        }
      };
      void run();
      return {
        close: () => {
          closed = true;
          controller.abort();
        },
      };
    },
  };
}

export default FutureMail;
