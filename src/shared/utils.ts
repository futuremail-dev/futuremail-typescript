// Generated SDK source. Changes are synchronized from FutureMail.
import type { DnsRecord, EmailAddress } from "./types";
import type { AddressInput } from "./schemas";

/*
 * Plain constants the zod schemas use, kept here (no zod import) so browser code can validate
 * the same way without bundling zod.
 */
/** An address's local part (before the @), after trim + lowercase. */
export const LOCAL_PART_RE = /^[a-z0-9](?:[a-z0-9._+-]{0,62}[a-z0-9])?$/;
/** A domain name, after trim + lowercase. */
export const DOMAIN_NAME_RE = /^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)+$/;
export const MAX_SUPPRESSIONS_PER_REQUEST = 1000;
/** The largest email we send: the whole MIME message, headers and encoded files included. */
export const MAX_MESSAGE_BYTES = 10 * 1024 * 1024;

/**
 * A conservative estimate of an email's size once encoded: every file and the text body as
 * base64 (4/3, plus line breaks, plus part headers) and room for the message headers. Files of
 * a draft must fit with its text so the draft can be sent (about 7.3 MB of files with a short body).
 */
export function encodedMessageBytes(fileSizes: number[], text = ""): number {
  const base64 = (n: number) => Math.ceil(n / 3) * 4 * (78 / 76) + 512;
  const textBytes = new TextEncoder().encode(text).byteLength;
  return 64 * 1024 + fileSizes.reduce((t, n) => t + base64(n), 0) + base64(textBytes);
}

/** `name <address>`: the name is anything before the last `<…>` (quoted or not). */
const ANGLE = /^\s*([\s\S]*?)\s*<\s*([^<>\s]+@[^<>\s]+)\s*>\s*$/;

/** A display name as written: `"Lovelace, \\"Ada\\""` → `Lovelace, "Ada"` (quoted, \\-escapes undone); unquoted names as they are. */
function unquoteName(raw: string): string | null {
  const t = raw.trim();
  if (t.startsWith('"')) {
    let out = "";
    let i = 1;
    for (; i < t.length; i++) {
      const ch = t[i]!;
      if (ch === "\\" && i + 1 < t.length) out += t[++i];
      else if (ch === '"') break;
      else out += ch;
    }
    if (i === t.length - 1) return out.trim() || null; // the closing quote is the last character
  }
  return t.replace(/^"|"$/g, "").trim() || null;
}

/** Parse "Ada Lovelace <ada@x.com>" / "\"Lovelace, Ada\" <ada@x.com>" / "ada@x.com" / { address, name } into an EmailAddress. */
export function parseAddress(input: AddressInput): EmailAddress {
  if (typeof input !== "string") {
    return { address: input.address.trim().toLowerCase(), name: input.name?.trim() || null };
  }
  const m = input.match(ANGLE);
  if (m) return { address: m[2]!.trim().toLowerCase(), name: unquoteName(m[1]!) };
  return { address: input.trim().toLowerCase(), name: null };
}

export function parseAddressList(input: AddressInput | AddressInput[] | undefined | null): EmailAddress[] {
  if (!input) return [];
  const list: AddressInput[] = Array.isArray(input) ? input : [input];
  return list
    .flatMap((i): AddressInput[] => (typeof i === "string" ? splitAddresses(i) : [i]))
    .map(parseAddress)
    .filter((a) => a.address.includes("@"));
}

/** Split a comma/semicolon separated recipient string, respecting quoted names. */
/**
 * Walk recipient text tracking "quoted names" (with \-escapes, as formatAddress writes them) and
 * <addresses>: `free` is true for characters outside both, where separators count.
 */
function* scanAddressText(s: string): Generator<{ ch: string; free: boolean }> {
  let quoted = false;
  let angle = false;
  let escaped = false;
  for (const ch of s) {
    if (escaped) {
      escaped = false;
      yield { ch, free: false };
      continue;
    }
    if (quoted && ch === "\\") {
      escaped = true;
      yield { ch, free: false };
      continue;
    }
    if (ch === '"' && !angle) quoted = !quoted;
    else if (ch === "<" && !quoted) angle = true;
    else if (ch === ">" && !quoted) angle = false;
    yield { ch, free: !quoted && !angle };
  }
}

export function splitAddresses(s: string): string[] {
  const out: string[] = [];
  let cur = "";
  for (const { ch, free } of scanAddressText(s)) {
    if ((ch === "," || ch === ";") && free) {
      if (cur.trim()) out.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/**
 * Split what someone typed or pasted into a recipient field. Like `splitAddresses` (commas and
 * semicolons outside quotes and <…>), and whitespace/newlines also separate recipients, but only
 * after a complete one: a bare address ("a@x.com b@y.com") or a closing ">" ("Ada <a@x.com> b@y.com").
 * So "Ada Lovelace <ada@x.com>" and "\"Lovelace, Ada\" <ada@x.com>" stay one recipient.
 */
export function splitRecipientText(s: string): string[] {
  const out: string[] = [];
  let cur = "";
  const flush = () => {
    if (cur.trim()) out.push(cur.trim());
    cur = "";
  };
  for (const { ch, free } of scanAddressText(s)) {
    if (free) {
      if (ch === "," || ch === ";") {
        flush();
        continue;
      }
      if (/\s/.test(ch)) {
        const token = cur.trim();
        if (token && (token.endsWith(">") || isValidEmail(token))) {
          flush();
          continue;
        }
      }
    }
    cur += ch;
  }
  flush();
  return out;
}

/** True while `s` ends inside a quoted name or <…>, where a comma is part of the recipient. */
export function insideRecipientGroup(s: string): boolean {
  let free = true;
  for (const c of scanAddressText(s)) free = c.free;
  return !free;
}

export function formatAddress(a: EmailAddress): string {
  if (!a.name) return a.address;
  const needsQuotes = /[",;<>@()\\]/.test(a.name);
  return `${needsQuotes ? `"${a.name.replace(/(["\\])/g, "\\$1")}"` : a.name} <${a.address}>`;
}

/**
 * A sender display name that contains an email address or angle brackets lets a message read as
 * coming from someone else ("support@bank.com <me@mine.com>" shows as support@bank.com in many
 * clients). Returns why, or null when the name is fine.
 */
export function unsafeDisplayName(name: string): string | null {
  if (/[<>]/.test(name)) return "can't contain < or >";
  // Anything shaped like an address: local@domain.tld, also with spaces or full-width @ around it.
  if (/[^\s@＠]+\s*[@＠]\s*[^\s@＠]+\.[^\s@＠]+/.test(name)) return "can't contain an email address";
  return null;
}

export function displayName(a: EmailAddress | null | undefined): string {
  if (!a) return "Unknown";
  return a.name || a.address.split("@")[0]!;
}

export function isValidEmail(s: string): boolean {
  return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(s.trim());
}

export function domainOf(address: string): string {
  return address.slice(address.lastIndexOf("@") + 1).toLowerCase();
}

/**
 * Domain of the simulated test recipients, e.g. "test.futuremail.dev".
 * delivered@, bounced@, complained@ and delayed@ (optionally +label) never
 * reach a real inbox and don't count against sending limits.
 */
export function testEmailDomain(platformDomain: string): string {
  return `test.${platformDomain.toLowerCase()}`;
}

/** Plain-text fallback for HTML-only mail, shared by inbox snippets and MCP readers. */
export function htmlToText(html: string): string {
  return html
    .replace(/<(style|script|head)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|tr|li|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n\s*/g, "\n\n")
    .trim();
}

/** Strip Re:/Fwd: prefixes for threading and display. */
export function normalizeSubject(subject: string): string {
  return subject.replace(/^\s*((re|fw|fwd|aw|sv|antw)\s*(\[\d+\])?\s*:\s*)+/i, "").trim();
}

/**
 * A domain's DNS records as a BIND zone file fragment, which most DNS providers can import
 * (Cloudflare, Route 53, …) and any script can parse: one `<host> <ttl> IN <type> …` line each.
 * Hosts are relative to `$ORIGIN`; CNAME/MX targets are absolute; TXT is split into 255-byte strings.
 */
export function toZoneFile(domain: string, records: Pick<DnsRecord, "type" | "name" | "value" | "priority" | "description">[], ttl = 300): string {
  const abs = (h: string) => (h.endsWith(".") ? h : `${h}.`);
  const txt = (v: string) => (v.match(/.{1,255}/g) ?? [""]).map((c) => `"${c.replace(/["\\]/g, "\\$&")}"`).join(" ");
  const lines = records.map((r) => {
    const host = r.name || "@";
    const data = r.type === "MX" ? `${r.priority ?? 10} ${abs(r.value)}` : r.type === "CNAME" ? abs(r.value) : txt(r.value);
    return `${host}\t${ttl}\tIN\t${r.type}\t${data}\t; ${r.description}`;
  });
  return [`; DNS records for ${domain} from FutureMail`, `$ORIGIN ${abs(domain)}`, ...lines, ""].join("\n");
}
