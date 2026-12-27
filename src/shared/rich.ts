// Generated SDK source. Changes are synchronized from FutureMail.
/**
 * Rich messages: Markdown (with Mermaid diagrams), interactive apps and one-tap reply buttons.
 *
 * On the wire a rich email is ordinary MIME with one extra alternative part, placed like AMP's
 * (text/plain → rich → text/html), so any client that doesn't know it shows the HTML:
 *
 *   multipart/alternative
 *     text/plain                              fallback (the Markdown source, links)
 *     application/vnd.futuremail.rich+json    RichContent, below
 *     text/html                               fallback (rendered Markdown, app and diagram cards)
 *
 * FutureMail reads the rich part on receipt (any sender may include one) and renders it natively;
 * everyone else reads the fallbacks, whose cards link to a hosted view of the message.
 */
import { z } from "zod";

export const RICH_CONTENT_TYPE = "application/vnd.futuremail.rich+json";
export const RICH_VERSION = 1;

/** Limits, shared by the send schema and the parser of received rich parts. */
export const RICH_LIMITS = {
  markdownChars: 512_000,
  /** An app is one self-contained HTML document (inline its scripts and assets, or load them from https URLs). */
  appHtmlChars: 2_000_000,
  appTitleChars: 120,
  appMinHeight: 120,
  appMaxHeight: 2000,
  appDefaultHeight: 480,
  actions: 6,
  actionLabelChars: 40,
  actionReplyChars: 2000,
} as const;

export interface RichApp {
  /** A complete HTML document: scripts, styles, canvas, WebGL… It runs sandboxed, only once the reader opens it. */
  html: string;
  /** Shown on the card that opens it. */
  title: string | null;
  /** Preferred height in CSS pixels (null: 480). The app can resize itself too (see docs). */
  height: number | null;
}

export interface RichAction {
  /** Button text. */
  label: string;
  /** The reply sent when the reader taps the button (defaults to the label). */
  reply: string;
}

/** The rich part of a message. */
export interface RichContent {
  version: 1;
  /** GitHub-flavored Markdown. ```mermaid code blocks render as diagrams. */
  markdown: string | null;
  app: RichApp | null;
  /** One-tap replies: buttons under the message that reply to the sender. */
  actions: RichAction[];
}

/** GET /v/:token: a rich message's public view (the link its fallback HTML points to). No recipients. */
export interface RichView {
  subject: string;
  from: { address: string; name: string | null };
  date: string;
  markdown: string | null;
  /** The app's HTML is served separately (GET /v/:token/app), sandboxed. */
  app: { title: string | null; height: number | null } | null;
  actions: RichAction[];
  /** Where replies go: every Reply-To address, else the sender (the action buttons draft a mail to all of them). */
  replyTo: string[];
}

/* ── Schemas ─────────────────────────────────────────────────────────── */

export const richAppInput = z.object({
  html: z.string().min(1).max(RICH_LIMITS.appHtmlChars),
  title: z.string().trim().max(RICH_LIMITS.appTitleChars).optional(),
  height: z.number().int().min(RICH_LIMITS.appMinHeight).max(RICH_LIMITS.appMaxHeight).optional(),
});
export type RichAppInput = z.input<typeof richAppInput>;

export const richActionInput = z.object({
  label: z.string().trim().min(1).max(RICH_LIMITS.actionLabelChars),
  reply: z.string().trim().min(1).max(RICH_LIMITS.actionReplyChars).optional(),
});
export type RichActionInput = z.input<typeof richActionInput>;

/** The rich fields of a send or reply. */
export const richFields = {
  /**
   * GitHub-flavored Markdown body. FutureMail recipients see it rendered (```mermaid blocks as
   * diagrams); everyone else gets HTML and text rendered from it, unless you pass `html` / `text`.
   */
  markdown: z.string().max(RICH_LIMITS.markdownChars).optional(),
  /** An interactive app (HTML + JS) shown in the message. Other clients get a link to open it in the browser. */
  app: richAppInput.optional(),
  /** Up to 6 one-tap reply buttons. Other clients get `mailto:` links that prefill the reply. */
  actions: z.array(richActionInput).max(RICH_LIMITS.actions).optional(),
};

/** The rich MIME part as received: lenient on absent fields, strict on sizes. */
const wireSchema = z.object({
  version: z.literal(RICH_VERSION),
  markdown: z.string().max(RICH_LIMITS.markdownChars).nullish(),
  app: z
    .object({
      html: z.string().min(1).max(RICH_LIMITS.appHtmlChars),
      title: z.string().max(RICH_LIMITS.appTitleChars).nullish(),
      height: z.number().int().min(RICH_LIMITS.appMinHeight).max(RICH_LIMITS.appMaxHeight).nullish(),
    })
    .nullish(),
  actions: z
    .array(z.object({ label: z.string().trim().min(1).max(RICH_LIMITS.actionLabelChars), reply: z.string().max(RICH_LIMITS.actionReplyChars).nullish() }))
    .max(RICH_LIMITS.actions)
    .nullish(),
});

/* ── Helpers ─────────────────────────────────────────────────────────── */

/** Build the rich part from send fields; null when there is nothing rich in them. */
export function richFromInput(input: { markdown?: string; app?: RichAppInput; actions?: RichActionInput[] }): RichContent | null {
  const markdown = input.markdown?.trim() ? input.markdown : null;
  const app = input.app ? { html: input.app.html, title: input.app.title?.trim() || null, height: input.app.height ?? null } : null;
  const actions = (input.actions ?? []).map((a) => ({ label: a.label.trim(), reply: a.reply?.trim() || a.label.trim() }));
  if (!markdown && !app && !actions.length) return null;
  return { version: RICH_VERSION, markdown, app, actions };
}

/** Parse a received rich part (JSON text). Null when it is malformed, too large or empty. */
export function parseRichContent(json: string): RichContent | null {
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    return null;
  }
  const parsed = wireSchema.safeParse(value);
  if (!parsed.success) return null;
  const v = parsed.data;
  return richFromInput({
    markdown: v.markdown ?? undefined,
    app: v.app ? { html: v.app.html, title: v.app.title ?? undefined, height: v.app.height ?? undefined } : undefined,
    actions: (v.actions ?? []).map((a) => ({ label: a.label, reply: a.reply ?? undefined })),
  });
}

const FENCE_OPEN = /^ {0,3}(`{3,}|~{3,})[ \t]*mermaid\b/im;

/** The Markdown has at least one ```mermaid diagram. */
export function hasMermaid(markdown: string | null | undefined): boolean {
  return !!markdown && FENCE_OPEN.test(markdown);
}

/** Needs the hosted view for other clients: an app or a diagram can't be shown in plain email HTML. */
export function richNeedsView(rich: RichContent | null): boolean {
  return !!rich && (!!rich.app || hasMermaid(rich.markdown));
}

/** `mailto:` link that drafts an action's reply (fallback for clients without FutureMail). */
export function actionMailto(to: string | string[], subject: string, reply: string): string {
  const re = /^re:/i.test(subject.trim()) ? subject.trim() : `Re: ${subject.trim()}`;
  // RFC 6068: addresses separated by a literal ",", each percent-encoded (keeping "@" readable).
  const recipients = (Array.isArray(to) ? to : [to]).map((a) => encodeURIComponent(a).replace(/%40/g, "@")).join(",");
  return `mailto:${recipients}?subject=${encodeURIComponent(re)}&body=${encodeURIComponent(reply)}`;
}
