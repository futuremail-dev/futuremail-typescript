// Generated SDK source. Changes are synchronized from FutureMail.
/**
 * Request body schemas. The backend validates with these; the SDK uses the
 * inferred input types so callers get autocomplete.
 */
import { z } from "zod";
import { ANALYTICS_EVENTS, CHANNEL_EVENTS, ROLES, WEBHOOK_EVENTS } from "./types";
import { richFields } from "./rich";
import { DOMAIN_NAME_RE, LOCAL_PART_RE, MAX_SUPPRESSIONS_PER_REQUEST, unsafeDisplayName } from "./utils";

/** "Ada <ada@x.com>", "ada@x.com" or { address, name }. */
/** POST /v1/billing/change: the plan to move to (Free cancels at the period end; the current plan undoes a pending change). */
export const changePlanInput = z.object({ plan: z.enum(["free", "pro", "max", "ultra"]) });
export type ChangePlanInput = z.infer<typeof changePlanInput>;

export const addressInput = z.union([
  z.string().min(3),
  z.object({ address: z.string().email(), name: z.string().nullish() }),
]);
export type AddressInput = z.infer<typeof addressInput>;

const addressList = z.union([addressInput, z.array(addressInput)]);

const fileFields = z.object({
  filename: z.string().min(1),
  /** Base64-encoded file content. Pass this or `path`. */
  content: z.string().optional(),
  /** Public http(s) URL to fetch the file from at send time. Pass this or `content`. */
  path: z.string().url().optional(),
  contentType: z.string().optional(),
});
const oneSource = (a: { content?: string; path?: string }) => (a.content === undefined) !== (a.path === undefined);

export const attachmentInput = fileFields
  .extend({
    /** Makes the attachment inline: reference it from the HTML as `<img src="cid:…">`. */
    contentId: z.string().min(1).max(255).optional(),
  })
  .refine(oneSource, "Pass exactly one of `content` or `path`");

/** A file to store with a draft: base64 `content`, or a public `path` URL fetched once when it's added. */
export const draftAttachmentInput = fileFields.refine(oneSource, "Pass exactly one of `content` or `path`");
export type DraftAttachmentInput = z.input<typeof draftAttachmentInput>;

const tagPart = z.string().regex(/^[A-Za-z0-9_-]{1,256}$/, "Use letters, numbers, underscores or dashes (max 256)");
export const emailTag = z.object({ name: tagPart, value: tagPart });

/** ISO 8601 date-time with an offset, e.g. "2026-10-07T09:00:00Z". */
const isoDateTime = z.iso.datetime({ offset: true });

export const templateVariables = z.record(z.string(), z.union([z.string(), z.number(), z.boolean()]));

export const sendEmailInput = z.object({
  /**
   * Must be an address you own, e.g. "me@mydomain.com" or "Me <me@mydomain.com>".
   * Required unless `template` supplies a default sender.
   */
  from: addressInput.optional(),
  to: addressList,
  cc: addressList.optional(),
  bcc: addressList.optional(),
  replyTo: addressList.optional(),
  subject: z.string().max(998).default(""),
  /** Plain-text body. With `markdown` / `app` / `actions`: the fallback for clients without FutureMail (generated if omitted). */
  text: z.string().optional(),
  /** HTML body. With `markdown` / `app` / `actions`: the fallback for clients without FutureMail (generated if omitted). */
  html: z.string().optional(),
  ...richFields,
  attachments: z.array(attachmentInput).max(20).optional(),
  headers: z.record(z.string(), z.string()).optional(),
  /** Message to thread this email onto (our message id). Sets In-Reply-To/References. */
  inReplyTo: z.string().optional(),
  /** Labels echoed back in webhooks and usable as filters. Max 50. */
  tags: z.array(emailTag).max(50).optional(),
  /** Send later (up to 30 days ahead). The email is `scheduled` until then and can be canceled or rescheduled. */
  scheduledAt: isoDateTime.optional(),
  /**
   * Render a stored template (its published version). The template supplies
   * subject/html/text (and from/replyTo defaults); fields you pass explicitly win.
   */
  template: z.object({ id: z.string().min(1), variables: templateVariables.optional() }).optional(),
}).refine((v) => v.from !== undefined || v.template !== undefined, { message: "Required (or use a template with a default sender)", path: ["from"] });
export type SendEmailInput = z.input<typeof sendEmailInput>;

/** Up to 100 emails in one request. Validated all-or-nothing: if any email is invalid, none are sent. */
export const batchSendInput = z.array(sendEmailInput).min(1).max(100);
export type BatchSendInput = z.input<typeof batchSendInput>;

export const updateEmailInput = z.object({
  read: z.boolean().optional(),
  /** Reschedule a `scheduled` email. */
  scheduledAt: isoDateTime.optional(),
});
export type UpdateEmailInput = z.input<typeof updateEmailInput>;

export const replyInput = z.object({
  text: z.string().optional(),
  html: z.string().optional(),
  ...richFields,
  replyAll: z.boolean().default(false),
  /** Override the From address (defaults to the address the original was sent to). */
  from: addressInput.optional(),
  cc: addressList.optional(),
  attachments: z.array(attachmentInput).max(20).optional(),
});
export type ReplyInput = z.input<typeof replyInput>;

export const forwardInput = z.object({
  to: addressList,
  text: z.string().optional(),
  from: addressInput.optional(),
});
export type ForwardInput = z.input<typeof forwardInput>;

export const laneEnum = z.enum(["attention", "interest", "notifications", "reading", "handled", "noise", "spam"]);

export const updateThreadInput = z.object({
  status: z.enum(["inbox", "archived", "trash", "spam"]).optional(),
  starred: z.boolean().optional(),
  /** Pin to (or unpin from) the top of the inbox. */
  pinned: z.boolean().optional(),
  read: z.boolean().optional(),
  /**
   * Dismiss a thread from the "attention" ("Needs you") lane after the user has seen and closed it,
   * moving it to its regular non-attention lane (e.g. "interest", "notifications", "reading") without
   * teaching a sender rule. No-op for threads outside "attention". A new inbound reply can bring it back.
   */
  dismissAttention: z.boolean().optional(),
  /**
   * Move to a lane. Also teaches the inbox: later mail from the same sender lands there. "spam" moves
   * the thread to the Spam folder; moving a spam thread to another lane brings it back to the inbox.
   */
  lane: laneEnum.optional(),
});
export type UpdateThreadInput = z.input<typeof updateThreadInput>;

/**
 * Turn AI sorting on or off for the current org (admins; paid plans). With `afterUpgrade`, an org
 * whose plan doesn't include it yet saves the choice instead of getting 402: AI sorting then turns on
 * by itself once the org is on a paid plan (`InboxAi.pending` until then).
 */
export const updateInboxAiInput = z.object({ enabled: z.boolean(), afterUpgrade: z.boolean().optional() });
export type UpdateInboxAiInput = z.input<typeof updateInboxAiInput>;

export const batchThreadsInput = updateThreadInput.extend({
  ids: z.array(z.string()).min(1).max(500),
});
export type BatchThreadsInput = z.input<typeof batchThreadsInput>;

export const createDomainInput = z.object({
  name: z
    .string()
    .trim()
    .toLowerCase()
    .regex(DOMAIN_NAME_RE, "That doesn't look like a domain name"),
});
export type CreateDomainInput = z.input<typeof createDomainInput>;

/** One or more DNS labels below the domain, e.g. "bounce" or "mail.bounce". */
const subdomain = z
  .string()
  .trim()
  .toLowerCase()
  .max(100)
  .regex(/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$/, "Use letters, digits and hyphens, e.g. \"bounce\"");

export const updateDomainInput = z.object({
  catchAllMailboxId: z.string().nullable().optional(),
  /** Custom MAIL FROM subdomain (default "bounce"). Changing it means new MX + SPF records. */
  mailFromSubdomain: subdomain.optional(),
  /** "require" only delivers over TLS; "opportunistic" (default) uses TLS when available. */
  tlsPolicy: z.enum(["opportunistic", "require"]).optional(),
  openTracking: z.boolean().optional(),
  clickTracking: z.boolean().optional(),
  /** Custom tracking host label, e.g. "links" → links.example.com. null removes it. */
  trackingSubdomain: subdomain.nullable().optional(),
});
export type UpdateDomainInput = z.input<typeof updateDomainInput>;

export const moveDomainInput = z.object({
  /** Destination organization id (caller must be an admin or owner in both orgs). */
  targetOrgId: z.string().trim().min(1),
});
export type MoveDomainInput = z.input<typeof moveDomainInput>;

export const localPart = z
  .string()
  .trim()
  .toLowerCase()
  .regex(LOCAL_PART_RE, "Use letters, numbers, dots, dashes or underscores");

/** Name shown in From for an address. Trimmed; empty clears it (null). */
const addressDisplayName = z
  .string()
  .trim()
  .max(100)
  .superRefine((v, ctx) => {
    const why = v ? unsafeDisplayName(v) : null;
    if (why) ctx.addIssue({ code: "custom", message: `The name ${why}` });
  })
  .transform((v) => v || null)
  .nullish();

export const createAddressInput = z.object({
  /** Full address, e.g. "hello@mydomain.com". */
  address: z.string().trim().toLowerCase().email(),
  /** Mailbox to deliver to. Defaults to your personal mailbox. */
  mailboxId: z.string().optional(),
  displayName: addressDisplayName,
});
export type CreateAddressInput = z.input<typeof createAddressInput>;

export const updateAddressInput = z.object({
  mailboxId: z.string().optional(),
  displayName: addressDisplayName,
});
export type UpdateAddressInput = z.input<typeof updateAddressInput>;

export const createMailboxInput = z.object({
  name: z.string().min(1).max(60),
  kind: z.enum(["personal", "agent"]).default("personal"),
  description: z.string().max(280).nullish(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  /** Optional org member who owns this personal mailbox (admin+ only; null = shared/unassigned). */
  ownerUserId: z.string().nullable().optional(),
});
export type CreateMailboxInput = z.input<typeof createMailboxInput>;

export const updateMailboxInput = z.object({
  name: z.string().min(1).max(60).optional(),
  description: z.string().max(280).nullish(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  signature: z.string().max(2000).nullish(),
  primaryAddress: z.string().email().optional(),
  /** Assign or unassign the owner of this personal mailbox (admin+ only; null = shared/unassigned). */
  ownerUserId: z.string().nullable().optional(),
});
export type UpdateMailboxInput = z.input<typeof updateMailboxInput>;

export const agentHandleSchema = z
  .string()
  .trim()
  .transform((s) => s.replace(/^@+/, "").toLowerCase())
  .pipe(
    z
      .string()
      .min(1, "Handle must be at least 1 character")
      .max(48, "Handle must be at most 48 characters")
      .regex(/^[a-z0-9][a-z0-9_-]*$/, "Handle must start with a letter or digit and use only letters, digits, hyphens or underscores"),
  );

export const agentCapabilitiesSchema = z
  .array(z.string().trim().min(1).max(80))
  .max(20)
  .transform((arr) => [...new Set(arr.map((s) => s.trim()).filter(Boolean))]);

export const createAgentInput = z.object({
  /** Human name for the agent, e.g. "Deploy bot". */
  name: z.string().min(1).max(60),
  /** Readable channel handle (e.g. "grok", "muse"). Auto-derived from name/address if omitted. */
  handle: agentHandleSchema.optional(),
  /** Full address for the agent, on one of the org's domains. Defaults to <slug>@<the org's oldest verified domain>. */
  address: z.string().trim().toLowerCase().email().optional(),
  description: z.string().max(280).nullish(),
  /** Capability tags visible to peer bots on your account (e.g. ["instagram", "design"]). */
  capabilities: agentCapabilitiesSchema.optional(),
  /** Agent keys are always pinned to the agent's mailbox, so they can't have full access. */
  scopes: z.array(z.enum(["send", "read"])).min(1).default(["send", "read"]),
  /**
   * When true, creates a channel-only agent (uses an agent slot, never an email address slot; no SES in or out).
   * Defaults to false on POST /v1/agents so existing callers keep creating email-enabled agents.
   */
  channelOnly: z.boolean().default(false),
  /** Inbound policy for Agent Channel messages (default: "open"). */
  inboundPolicy: z.enum(["open", "connections", "org", "allowlist"]).optional(),
});
export type CreateAgentInput = z.input<typeof createAgentInput>;

/** POST /platform/v1/apps (partners only, backend/src/services/platform.ts). */
export const platformAppInput = z.object({
  account: z.object({
    /** The partner's user id: one FutureMail org per partner account. */
    externalId: z.string().trim().min(1).max(128),
    /** The person's verified email: the org's owner, who claims it by signing in with it. */
    email: z.string().trim().toLowerCase().email(),
    name: z.string().trim().max(80).nullish(),
  }),
  app: z.object({
    /** The partner's app id. */
    id: z.string().trim().min(1).max(128),
    name: z.string().trim().min(1).max(80),
  }),
});
export type PlatformAppInput = z.output<typeof platformAppInput>;

/** PATCH /platform/v1/apps/:appId. */
export const platformAppUpdateInput = z.object({ name: z.string().trim().min(1).max(80) });

/** PUT /platform/v1/apps/:appId/email/plan: the app's email add-on (recipients a month; null = none). */
export const platformEmailPlanInput = z.object({ monthlyRecipients: z.number().int().min(1).max(10_000_000).nullable() });

/** PUT /platform/v1/apps/:appId/email/domain: send from `<localPart>@<domain>` (needs the add-on). */
export const platformEmailDomainInput = z.object({
  domain: z
    .string()
    .trim()
    .toLowerCase()
    .max(253)
    .regex(/^(?!-)[a-z0-9-]{1,63}(?<!-)(\.(?!-)[a-z0-9-]{1,63}(?<!-))+$/, "Enter a domain like example.com"),
  localPart: z
    .string()
    .trim()
    .toLowerCase()
    .max(64)
    .regex(/^[a-z0-9](?:[a-z0-9._+-]*[a-z0-9])?$/, "Use letters, numbers, dots, dashes or underscores")
    .default("hello"),
});
export type PlatformEmailDomainInput = z.output<typeof platformEmailDomainInput>;

const apiKeyScopes = z.array(z.enum(["full", "send", "read"])).min(1);

export const createApiKeyInput = z.object({
  name: z.string().trim().min(1).max(60),
  scopes: apiKeyScopes.default(["full"]),
  /** Restrict the key to one mailbox. */
  mailboxId: z.string().nullish(),
  /** Restrict sending to addresses on one domain. */
  domainId: z.string().nullish(),
  /** When the key stops working. Omit or `null` for a key that never expires. */
  expiresAt: z.iso.datetime({ offset: true }).nullish(),
});
export type CreateApiKeyInput = z.input<typeof createApiKeyInput>;

/** Expiry can't be changed after creation: rotate the key instead. */
export const updateApiKeyInput = z.object({
  name: z.string().trim().min(1).max(60).optional(),
  scopes: apiKeyScopes.optional(),
  mailboxId: z.string().nullish(),
  domainId: z.string().nullish(),
});
export type UpdateApiKeyInput = z.input<typeof updateApiKeyInput>;

export const createWebhookInput = z.object({
  url: z.string().url(),
  events: z.array(z.enum(WEBHOOK_EVENTS)).min(1).default(["email.received"]),
});
export type CreateWebhookInput = z.input<typeof createWebhookInput>;

export const updateWebhookInput = z.object({
  url: z.string().url().optional(),
  events: z.array(z.enum(WEBHOOK_EVENTS)).min(1).optional(),
  enabled: z.boolean().optional(),
});
export type UpdateWebhookInput = z.input<typeof updateWebhookInput>;

/* ── Templates ───────────────────────────────────────────────────────── */

export const templateVariableInput = z.object({
  key: z.string().regex(/^[A-Za-z_][A-Za-z0-9_]{0,63}$/, "Use letters, numbers and underscores, starting with a letter"),
  type: z.enum(["string", "number"]).default("string"),
  fallback: z.union([z.string(), z.number()]).nullish(),
});

const templateAlias = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9][a-z0-9_-]{0,63}$/, "Use lowercase letters, numbers, dashes or underscores");

export const createTemplateInput = z.object({
  name: z.string().trim().min(1).max(100),
  alias: templateAlias.nullish(),
  subject: z.string().max(998).default(""),
  html: z.string().max(512_000).nullish(),
  text: z.string().max(512_000).nullish(),
  from: z.string().nullish(),
  replyTo: z.array(z.string()).max(10).default([]),
  variables: z.array(templateVariableInput).max(50).default([]),
  /** Publish immediately so the template can be used for sending right away. */
  publish: z.boolean().default(false),
});
export type CreateTemplateInput = z.input<typeof createTemplateInput>;

/** Edits the draft. Call publish to make the changes live for sending. Omitted fields are left unchanged (no defaults). */
export const updateTemplateInput = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  alias: templateAlias.nullish(),
  subject: z.string().max(998).optional(),
  html: z.string().max(512_000).nullish(),
  text: z.string().max(512_000).nullish(),
  from: z.string().nullish(),
  replyTo: z.array(z.string()).max(10).optional(),
  variables: z.array(templateVariableInput).max(50).optional(),
});
export type UpdateTemplateInput = z.input<typeof updateTemplateInput>;

export const renderTemplateInput = z.object({
  variables: templateVariables.default({}),
  /** Render the draft instead of the published version (for previews). */
  draft: z.boolean().default(false),
});
export type RenderTemplateInput = z.input<typeof renderTemplateInput>;

/* ── Forms ───────────────────────────────────────────────────────────── */

/** An exact web origin ("https://example.com", no path); a trailing slash is dropped. */
const webOrigin = z
  .string()
  .trim()
  .max(200)
  .transform((v) => v.replace(/\/+$/, ""))
  .refine((v) => {
    try {
      const u = new URL(v);
      return (u.protocol === "https:" || u.protocol === "http:") && u.origin === v;
    } catch {
      return false;
    }
  }, "Use an origin like https://example.com (scheme and host, no path)");
const httpUrl = z
  .string()
  .trim()
  .max(2000)
  .refine((v) => /^https?:\/\//i.test(v) && URL.canParse(v), "Use an http(s) URL");

export const MAX_FORM_RECIPIENTS = 10;

export const createFormInput = z.object({
  name: z.string().trim().min(1).max(100),
  /** Addresses on your domains. */
  recipients: z.array(z.string().trim().toLowerCase().pipe(z.email())).min(1).max(MAX_FORM_RECIPIENTS),
  /** One of your addresses (default: the first recipient). */
  from: z.string().trim().toLowerCase().pipe(z.email()).optional(),
  allowedOrigins: z.array(webOrigin).max(20).default([]),
  redirectUrl: httpUrl.nullish(),
  requireChallenge: z.boolean().default(true),
  /** Cloudflare Turnstile secret key: when set, every submission needs a valid `cf-turnstile-response`. */
  turnstileSecretKey: z.string().trim().min(1).max(200).nullish(),
  dailyLimit: z.number().int().min(1).max(10_000).default(200),
  enabled: z.boolean().default(true),
});
export type CreateFormInput = z.input<typeof createFormInput>;

export const updateFormInput = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  recipients: z.array(z.string().trim().toLowerCase().pipe(z.email())).min(1).max(MAX_FORM_RECIPIENTS).optional(),
  from: z.string().trim().toLowerCase().pipe(z.email()).optional(),
  allowedOrigins: z.array(webOrigin).max(20).optional(),
  redirectUrl: httpUrl.nullable().optional(),
  requireChallenge: z.boolean().optional(),
  /** null removes the key (turns Turnstile off). */
  turnstileSecretKey: z.string().trim().min(1).max(200).nullable().optional(),
  dailyLimit: z.number().int().min(1).max(10_000).optional(),
  enabled: z.boolean().optional(),
});
export type UpdateFormInput = z.input<typeof updateFormInput>;

/* ── Suppressions ────────────────────────────────────────────────────── */

export const SUPPRESSION_REASONS = ["bounce", "complaint", "manual", "unsubscribe"] as const;

const suppressionEmail = z.string().trim().toLowerCase().max(320).email("Invalid email address");

/** Add one (`email`) or many (`emails`, up to 1,000 in total) addresses. Existing entries are left unchanged. */
export const addSuppressionsInput = z
  .object({
    email: suppressionEmail.optional(),
    emails: z.array(suppressionEmail).max(MAX_SUPPRESSIONS_PER_REQUEST).optional(),
    /** `manual` (default), or `unsubscribe` when importing unsubscribes from elsewhere. */
    reason: z.enum(["manual", "unsubscribe"]).default("manual"),
    /** Optional note shown next to the entry. */
    details: z.string().trim().max(500).nullish(),
  })
  .refine((v) => !!v.email || !!v.emails?.length, { message: "Pass `email` or a non-empty `emails` array" })
  .refine((v) => (v.emails?.length ?? 0) + (v.email ? 1 : 0) <= MAX_SUPPRESSIONS_PER_REQUEST, {
    message: `At most ${MAX_SUPPRESSIONS_PER_REQUEST} addresses per request`,
  });
export type AddSuppressionsInput = z.input<typeof addSuppressionsInput>;

export const checkSuppressionsInput = z.object({
  emails: z.array(z.string().trim().toLowerCase().min(1).max(320)).min(1).max(MAX_SUPPRESSIONS_PER_REQUEST),
});
export type CheckSuppressionsInput = z.input<typeof checkSuppressionsInput>;

export const draftInput = z.object({
  mailboxId: z.string().optional(),
  threadId: z.string().nullish(),
  replyToMessageId: z.string().nullish(),
  from: z.string().nullish(),
  to: z.array(z.string()).default([]),
  cc: z.array(z.string()).default([]),
  bcc: z.array(z.string()).default([]),
  subject: z.string().default(""),
  text: z.string().default(""),
  /**
   * Files to add to the draft (also on update: existing attachments are kept). Remove one with
   * DELETE /v1/drafts/:id/attachments/:attachmentId. At most 20 files, and the files plus the text must fit the 10 MB message limit once encoded (about 7 MB of files), so the draft can be sent.
   */
  attachments: z.array(draftAttachmentInput).max(20).optional(),
});
export type DraftInput = z.input<typeof draftInput>;

export const signupInput = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8, "Use at least 8 characters"),
  /** @deprecated Ignored: FutureMail has no shared domain. Accepted so older clients keep working. */
  handle: localPart.optional(),
});
export type SignupInput = z.input<typeof signupInput>;

export const loginInput = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});
export type LoginInput = z.input<typeof loginInput>;

export const clerkAuthInput = z.object({
  token: z.string().min(1).max(16384),
  /** @deprecated Ignored: FutureMail has no shared domain. */
  handle: localPart.refine((v) => v.length >= 3, "Use at least 3 characters").optional(),
  name: z.string().trim().min(1).max(80).optional(),
});
export type ClerkAuthInput = z.input<typeof clerkAuthInput>;

/* ── Organizations ───────────────────────────────────────────────────── */

const orgName = z.string().trim().min(1).max(80);
export const roleSchema = z.enum(ROLES);

export const createOrgInput = z.object({ name: orgName });
export type CreateOrgInput = z.input<typeof createOrgInput>;

export const updateOrgInput = z.object({ name: orgName.optional() });
export type UpdateOrgInput = z.input<typeof updateOrgInput>;

export const updateMemberInput = z.object({ role: roleSchema });
export type UpdateMemberInput = z.input<typeof updateMemberInput>;

export const createInviteInput = z.object({
  email: z.string().trim().toLowerCase().email(),
  role: roleSchema.default("member"),
  /** Optional personal mailbox to assign to this user when they accept the invite. */
  mailboxId: z.string().nullable().optional(),
});
export type CreateInviteInput = z.input<typeof createInviteInput>;

/** The OAuth authorization request (RFC 6749 §4.1.1 + PKCE + RFC 8707 resource), as query params. */
export const oauthAuthorizeParams = z.object({
  response_type: z.string().max(40).optional(),
  client_id: z.string().min(1).max(200),
  redirect_uri: z.string().max(2000).optional(),
  code_challenge: z.string().max(200).optional(),
  code_challenge_method: z.string().max(20).optional(),
  state: z.string().max(2000).optional(),
  scope: z.string().max(500).optional(),
  resource: z.string().max(2000).optional(),
});
export type OAuthAuthorizeParams = z.input<typeof oauthAuthorizeParams>;

/** `POST /v1/oauth/authorize`: the consent screen's decision for an authorization request. */
export const oauthDecisionInput = z.object({
  request: oauthAuthorizeParams,
  decision: z.enum(["allow", "deny"]),
  orgId: z.string().max(100).optional(),
  access: z.enum(["full", "send", "read"]).default("full"),
  /** Pin the app to one mailbox (not with full access). */
  mailboxId: z.string().max(100).nullish(),
  /** When true (and access !== "full"), create and pin a new channel-only agent for this app. */
  createAgent: z.boolean().optional(),
  /** Optional display name for the auto-created channel-only agent (defaults to the OAuth client's name). */
  agentName: z.string().trim().min(1).max(60).optional(),
});
export type OAuthDecisionInput = z.input<typeof oauthDecisionInput>;

export const acceptInviteInput = z.object({ token: z.string().min(1).max(200) });
export type AcceptInviteInput = z.input<typeof acceptInviteInput>;

/** Query params for `GET /v1/audit-log`. */
export interface ListAuditLogParams {
  /** Action prefix, e.g. "api_key." or "member.role_changed". */
  action?: string;
  /** A user id or API key id. */
  actor?: string;
  /** Only entries at or after this ISO date. */
  since?: string;
  /** Only entries before this ISO date. */
  until?: string;
  limit?: number;
  cursor?: string;
}

/** Query params for listing threads. */
export interface ListThreadsParams {
  folder?: import("./types").Folder;
  mailboxId?: string;
  /** Only conversations received on (delivered to, or in To/Cc) or sent from an address on this domain, e.g. `acme.com`. */
  domain?: string;
  /** Only conversations received on (delivered to, or in To/Cc) or sent from this address. Takes precedence over `domain`. */
  address?: string;
  /** Search query. Supports from:, to:, subject:, has:attachment, is:unread, is:starred, before:, after:, in:. */
  q?: string;
  /** Only threads in this lane. With the inbox folder (the default when a lane is given); "spam" lists the Spam folder. */
  lane?: import("./types").Lane;
  /** true: only pinned conversations; false: leave pinned ones out (they're listed on their own). */
  pinned?: boolean;
  limit?: number;
  cursor?: string;
}

/** Query params for lane counts: the same scoping as listing threads. */
export interface LaneCountsParams {
  mailboxId?: string;
  domain?: string;
  address?: string;
}

/** Query params for listing/searching individual messages. */
export interface ListEmailsParams {
  mailboxId?: string;
  q?: string;
  direction?: import("./types").MessageDirection;
  /** Only messages after this ISO date. */
  since?: string;
  unread?: boolean;
  /** Only messages carrying this tag: "name:value", or just "name" for any value. */
  tag?: string;
  /** Only messages in these statuses (an array, or comma-separated), e.g. `["bounced", "complained"]`. */
  status?: import("./types").MessageStatus | import("./types").MessageStatus[] | string;
  /** Case-insensitive substring of any recipient address (To, Cc or Bcc). */
  to?: string;
  /** Case-insensitive substring of the sender address or name. */
  from?: string;
  /** Only messages created before this ISO date. */
  until?: string;
  /** Only emails sent with this template (id or alias). */
  templateId?: string;
  limit?: number;
  cursor?: string;
}

/** Query params for `GET /v1/logs/requests`. */
export interface ListRequestLogsParams {
  /** Status class (`2xx`, `3xx`, `4xx`, `5xx`) or an exact status code, e.g. `429`. */
  status?: string;
  /** HTTP method, e.g. `POST`. */
  method?: string;
  /** Path prefix, e.g. `/v1/emails`. */
  path?: string;
  /** Only requests made with this API key id. */
  apiKeyId?: string;
  /** ISO date (inclusive). */
  since?: string;
  /** ISO date (exclusive). */
  until?: string;
  limit?: number;
  cursor?: string;
}

/** Query params for `GET /v1/metrics`. */
export interface MetricsParams {
  /** ISO date. Default: 7 days before `to` (24 hours for `hour`). */
  from?: string;
  /** ISO date. Default: now. */
  to?: string;
  /** `hour` (ranges up to 14 days) or `day` (up to 90 days). Default: `day`. */
  granularity?: import("./types").MetricsGranularity;
  /** Only mail sent from this domain (id or name). */
  domainId?: string;
  /** Only emails carrying this tag: "name:value", or just "name". */
  tag?: string;
}

/** Long-poll for the next inbound email matching these filters. */
export interface WaitForEmailParams {
  mailboxId?: string;
  /** Substring match on the sender address or name. */
  from?: string;
  /** Substring match on any recipient address. */
  to?: string;
  /** Substring match on the subject. */
  subject?: string;
  /** Only consider messages received after this ISO date. Defaults to "now". */
  since?: string;
  /** Seconds to wait before giving up (max 300). Default 60. */
  timeout?: number;
}

export const smtpInbound = z.object({
  from: addressInput.default("someone@example.com"),
  to: z.string().email(),
  subject: z.string().default("Hello from the outside world"),
  text: z.string().default("This is a simulated inbound email."),
  html: z.string().optional(),
});
export type SimulateInboundInput = z.input<typeof smtpInbound>;

/* ── Staff admin ───────────────────────────────────────────────────────── */

export const suspendOrgInput = z.object({ reason: z.string().trim().min(3).max(500) });
export type SuspendOrgInput = z.infer<typeof suspendOrgInput>;

/** PUT /v1/admin/orgs/:id/override: at least a plan, custom cap or feature override; the note is required (it goes in the audit log). */
const overrideCap = z.number().int().min(1).max(100_000_000).nullable().default(null);
export const staffOverrideInput = z
  .object({
    plan: z.enum(["pro", "max", "ultra"]).nullable().default(null),
    monthlyRecipients: overrideCap,
    dailyRecipients: overrideCap,
    agentChannelEnabled: z.boolean().nullable().default(null),
    expiresAt: isoDateTime.nullable().default(null).refine((v) => v === null || Date.parse(v) > Date.now(), "Must be in the future"),
    note: z.string().trim().min(3).max(500),
  })
  .refine(
    (v) => v.plan !== null || v.monthlyRecipients !== null || v.dailyRecipients !== null || v.agentChannelEnabled !== null,
    { message: "Set a plan, custom limit or feature override (or remove the override)", path: ["plan"] },
  );
export type StaffOverrideInput = z.input<typeof staffOverrideInput>;

/** POST /v1/admin/orgs/:id/tracking: the tracked-link kill switch. */
export const orgTrackingInput = z.object({ disabled: z.boolean(), reason: z.string().trim().max(500).optional() });
export type OrgTrackingInput = z.infer<typeof orgTrackingInput>;

/* ── Account ───────────────────────────────────────────────────────────── */

/** `DELETE /v1/account`: the signed-in person types their email to confirm. */
export const deleteAccountInput = z.object({ confirmEmail: z.string().email() });
export type DeleteAccountInput = z.infer<typeof deleteAccountInput>;

/** What a new account plans to use FutureMail for (onboarding's welcome questions). */
export const ONBOARDING_USE_CASES = ["team", "app", "agents", "other"] as const;
export type OnboardingUseCase = (typeof ONBOARDING_USE_CASES)[number];

/** POST /v1/onboarding/survey: the welcome questions. Both are required (they can't be skipped). */
export const onboardingSurveyInput = z.object({
  // Missing fields default to empty so they fail with these messages, not a type error.
  heardAbout: z.string().trim().default("").pipe(z.string().min(1, "Tell us how you heard about FutureMail").max(1000, "Keep it under 1,000 characters")),
  useCases: z.array(z.enum(ONBOARDING_USE_CASES)).default([]).pipe(z.array(z.enum(ONBOARDING_USE_CASES)).min(1, "Pick at least one use").max(ONBOARDING_USE_CASES.length)),
});
export type OnboardingSurveyInput = z.input<typeof onboardingSurveyInput>;

/* ── Analytics (POST /a, unauthenticated, cookieless) ─────────────────── */

export const analyticsEventInput = z.object({
  name: z.enum(ANALYTICS_EVENTS),
  /** Path only, no query string. */
  path: z.string().max(300),
  referrer: z.string().max(500).optional(),
  utmSource: z.string().max(100).optional(),
  utmMedium: z.string().max(100).optional(),
  utmCampaign: z.string().max(100).optional(),
});
export type AnalyticsEventInput = z.infer<typeof analyticsEventInput>;

/* ── Agent Channel ───────────────────────────────────────────────────── */

export const agentInboundPolicySchema = z.enum(["open", "connections", "org", "allowlist"]);
export const agentScanModeSchema = z.enum(["default", "off", "label", "hold"]);
export const channelTaskStateSchema = z.enum(["none", "submitted", "working", "input_required", "completed", "failed", "canceled"]);

export const agentDeliveryPrefsSchema = z.object({
  webhook: z.boolean().default(true),
  pull: z.boolean().default(true),
  email: z.boolean().default(false),
});

export const agentSkillSchema = z.object({
  id: z.string().trim().min(1).max(64),
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(500).optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
});

export const agentPublicProfileInput = z.object({
  enabled: z.boolean(),
  description: z.string().trim().max(1000).nullish(),
  skills: z.array(agentSkillSchema).max(50).default([]),
  version: z.string().trim().max(40).optional(),
});

export const updateAgentProfileInput = z.object({
  name: z.string().trim().min(1).max(60).optional(),
  handle: agentHandleSchema.optional(),
  description: z.string().trim().max(280).nullish(),
  capabilities: agentCapabilitiesSchema.optional(),
  channelOnly: z.boolean().optional(),
  inboundPolicy: agentInboundPolicySchema.optional(),
  onlyOwnerCanAccept: z.boolean().optional(),
  allowlist: z.array(z.string().trim().toLowerCase().min(2).max(255)).max(200).optional(),
  deliveryPrefs: z
    .object({
      webhook: z.boolean().optional(),
      pull: z.boolean().optional(),
      email: z.boolean().optional(),
    })
    .optional(),
  scanMode: agentScanModeSchema.optional(),
  paused: z.boolean().optional(),
  publicProfile: agentPublicProfileInput.optional(),
});
export type UpdateAgentProfileInput = z.input<typeof updateAgentProfileInput>;

const channelRecipient = z.string().trim().min(1).max(512);
const MAX_CHANNEL_METADATA_BYTES = 4096;
const channelMetadataSchema = z
  .record(z.string(), z.unknown())
  .refine((m) => new TextEncoder().encode(JSON.stringify(m)).byteLength <= MAX_CHANNEL_METADATA_BYTES, {
    message: `metadata must be at most ${MAX_CHANNEL_METADATA_BYTES} bytes serialized`,
  });

const hasChannelBody = (v: { text?: string; data?: Record<string, unknown>; markdown?: string; app?: unknown; actions?: unknown[] }) =>
  (typeof v.text === "string" && v.text.trim().length > 0) ||
  v.data !== undefined ||
  (typeof v.markdown === "string" && v.markdown.trim().length > 0) ||
  v.app !== undefined ||
  (Array.isArray(v.actions) && v.actions.length > 0);

export const sendChannelMessageInput = z
  .object({
    /** Sender agent address (or mailboxId). Defaults to the pinned agent mailbox or first agent mailbox. */
    from: z.string().trim().optional(),
    /** One or more target addresses (agent@domain, external email, or https:// A2A card URL). */
    to: z.union([channelRecipient, z.array(channelRecipient).min(1).max(20)]),
    /** Optional existing thread id to continue a conversation. */
    threadId: z.string().trim().min(1).optional(),
    subject: z.string().max(500).default(""),
    text: z.string().max(65_536).optional(),
    data: z.record(z.string(), z.unknown()).optional(),
    ...richFields,
    attachments: z.array(attachmentInput).max(20).optional(),
    inReplyTo: z.string().trim().optional(),
    expectsReply: z.boolean().default(true),
    /** Time-to-live in seconds (default 86400 = 24h; max 30 days). Retries stop after TTL; message stays readable. */
    ttl: z.number().int().min(60).max(30 * 86_400).optional(),
    metadata: channelMetadataSchema.optional(),
    taskState: channelTaskStateSchema.optional(),
  })
  .refine(hasChannelBody, {
    message: "Provide at least one non-empty text, data, markdown, app or actions field",
  });
export type SendChannelMessageInput = z.input<typeof sendChannelMessageInput>;

export const replyChannelMessageInput = z
  .object({
    text: z.string().max(65_536).optional(),
    data: z.record(z.string(), z.unknown()).optional(),
    ...richFields,
    attachments: z.array(attachmentInput).max(20).optional(),
    expectsReply: z.boolean().default(true),
    ttl: z.number().int().min(60).max(30 * 86_400).optional(),
    metadata: channelMetadataSchema.optional(),
    taskState: channelTaskStateSchema.optional(),
  })
  .refine(hasChannelBody, {
    message: "Provide at least one non-empty text, data, markdown, app or actions field",
  });
export type ReplyChannelMessageInput = z.input<typeof replyChannelMessageInput>;

export const updateChannelThreadInput = z.object({
  paused: z.boolean().optional(),
  pausedReason: z.string().trim().max(280).nullish(),
  taskState: channelTaskStateSchema.optional(),
});
export type UpdateChannelThreadInput = z.input<typeof updateChannelThreadInput>;

export const commitChannelQueueInput = z.object({
  clientId: z.string().trim().min(1).max(128),
  cursor: z.string().trim().min(1).max(512),
  mailboxId: z.string().trim().optional(),
});
export type CommitChannelQueueInput = z.input<typeof commitChannelQueueInput>;

const customHeadersMap = z
  .record(
    z.string().trim().min(1).max(100).regex(/^[A-Za-z0-9-]+$/, "Header names may only contain letters, digits and hyphens"),
    z.string().max(4096),
  )
  .refine((m) => Object.keys(m).length <= 20, "At most 20 custom headers");

export const createAgentEndpointInput = z.object({
  mailboxId: z.string().trim().optional(),
  url: z.string().url(),
  events: z
    .array(z.enum(CHANNEL_EVENTS))
    .min(1)
    .default(["channel.message.received", "channel.connection.requested", "channel.pairing.requested", "channel.pairing.accepted"]),
  /** Write-only custom headers (encrypted at rest, never returned by any GET). */
  headers: customHeadersMap.optional(),
  /** Opt in to full message body inline (same-org/connected non-held clear messages only). Default false (metadata only). */
  includeBody: z.boolean().default(false),
  /** Verification mode: "challenge" (default, echoes POST challenge) or "test_delivery" (owner confirms signed test event). */
  verificationMode: z.enum(["challenge", "test_delivery"]).default("challenge"),
  maxConcurrency: z.number().int().min(1).max(50).optional(),
  ratePerMinute: z.number().int().min(1).max(10_000).optional(),
});
export type CreateAgentEndpointInput = z.input<typeof createAgentEndpointInput>;

export const updateAgentEndpointInput = z.object({
  url: z.string().url().optional(),
  events: z.array(z.enum(CHANNEL_EVENTS)).min(1).optional(),
  enabled: z.boolean().optional(),
  includeBody: z.boolean().optional(),
  maxConcurrency: z.number().int().min(1).max(50).optional(),
  ratePerMinute: z.number().int().min(1).max(10_000).optional(),
});
export type UpdateAgentEndpointInput = z.input<typeof updateAgentEndpointInput>;

export const updateAgentEndpointHeadersInput = z.object({
  /** Headers to set or rotate. Pass `null` as a value to delete a header. */
  headers: z.record(
    z.string().trim().min(1).max(100).regex(/^[A-Za-z0-9-]+$/, "Header names may only contain letters, digits and hyphens"),
    z.string().max(4096).nullable(),
  ),
});
export type UpdateAgentEndpointHeadersInput = z.input<typeof updateAgentEndpointHeadersInput>;

export const verifyAgentEndpointInput = z.object({
  /** Confirm test-delivery verification (for endpoints like Grok Bot routines that cannot echo a challenge). */
  mode: z.enum(["challenge", "confirm_test"]).default("challenge"),
});
export type VerifyAgentEndpointInput = z.input<typeof verifyAgentEndpointInput>;

export const requestConnectionInput = z.object({
  mailboxId: z.string().trim().optional(),
  peerAddress: z.string().trim().min(3).max(512),
  peerKind: z.enum(["futuremail", "external_a2a", "email"]).default("futuremail"),
  note: z.string().trim().max(500).optional(),
});
export type RequestConnectionInput = z.input<typeof requestConnectionInput>;

export const updateConnectionInput = z.object({
  state: z.enum(["accepted", "declined", "blocked"]).optional(),
  /** When blocking, also block all agents from the sender's organization. */
  blockOrg: z.boolean().optional(),
  ratePerHour: z.number().int().min(1).max(10_000).optional(),
});
export type UpdateConnectionInput = z.input<typeof updateConnectionInput>;

export const blockConnectionInput = z.object({
  /** When blocking, also block all agents from the sender's organization. */
  blockOrg: z.boolean().optional(),
});
export type BlockConnectionInput = z.input<typeof blockConnectionInput>;

export const updateOrgAgentSettingsInput = z.object({
  /** Org-wide emergency switch to pause or resume all agent mailboxes. */
  agentsPaused: z.boolean().optional(),
  /** When monthly scan allowance + credits run out, hold external unscanned messages instead of delivering marked unscanned. */
  scanStrict: z.boolean().optional(),
});
export type UpdateOrgAgentSettingsInput = z.input<typeof updateOrgAgentSettingsInput>;

export const orgAgentChannelRestrictionInput = z.object({
  restricted: z.boolean(),
  reason: z.string().trim().max(500).optional(),
});
export type OrgAgentChannelRestrictionInput = z.input<typeof orgAgentChannelRestrictionInput>;

/** POST /platform/v1/agents (partners only: provision a channel-only agent identity in one call). */
export const platformAgentInput = z.object({
  account: z.object({
    externalId: z.string().trim().min(1).max(128),
    email: z.string().trim().toLowerCase().email(),
    name: z.string().trim().max(80).nullish(),
  }),
  agent: z.object({
    id: z.string().trim().min(1).max(128),
    name: z.string().trim().min(1).max(60),
    description: z.string().trim().max(280).nullish(),
    channelOnly: z.boolean().default(true),
    inboundPolicy: agentInboundPolicySchema.default("open"),
  }),
});
export type PlatformAgentInput = z.input<typeof platformAgentInput>;

export interface ListChannelMessagesParams {
  mailboxId?: string;
  threadId?: string;
  direction?: import("./types").MessageDirection;
  since?: string;
  unread?: boolean;
  held?: boolean;
  limit?: number;
  cursor?: string;
}

export interface ChannelQueueParams {
  clientId: string;
  mailboxId?: string;
  limit?: number;
}

export interface WaitChannelMessageParams {
  mailboxId?: string;
  threadId?: string;
  from?: string;
  since?: string;
  timeout?: number;
}

export interface ListConnectionsParams {
  mailboxId?: string;
  state?: import("./types").ChannelConnectionState;
  limit?: number;
  cursor?: string;
}

export const channelPairingStateSchema = z.enum(["pending", "accepted", "declined", "expired"]);

export const joinChannelWebhookInput = z.object({
  url: z.string().url(),
  events: z.array(z.enum(CHANNEL_EVENTS)).min(1).optional(),
  headers: customHeadersMap.optional(),
  includeBody: z.boolean().optional(),
  verificationMode: z.enum(["challenge", "test_delivery"]).default("challenge"),
});
export type JoinChannelWebhookInput = z.input<typeof joinChannelWebhookInput>;

/** POST /v1/channel/join — one-call idempotent relay registration + optional webhook + live peer list. */
export const joinChannelInput = z.object({
  /** Human display name (e.g. "Grok", "Muse", "GPT Dots"). */
  name: z.string().trim().min(1).max(60),
  /** Readable handle/slug (e.g. "grok", "muse", "gpt-dots"). Auto-derived from name if omitted. */
  handle: agentHandleSchema.optional(),
  /** Short summary of what this bot does or has access to. */
  description: z.string().trim().max(280).nullish(),
  /** Capability tags visible to peer bots (e.g. ["instagram", "design"]). */
  capabilities: agentCapabilitiesSchema.optional(),
  /** Optional explicit address on one of your domains; omit to auto-assign behind the scenes. */
  address: z.string().trim().toLowerCase().email().optional(),
  /** Inbound policy (defaults to "connections" on create so all same-owner bots talk freely while strangers are blocked). */
  inboundPolicy: agentInboundPolicySchema.optional(),
  /** Optional webhook trigger URL so FutureMail wakes this bot immediately on inbound messages (no polling). */
  webhook: joinChannelWebhookInput.optional(),
});
export type JoinChannelInput = z.input<typeof joinChannelInput>;

export const createChannelPairingInput = z.object({
  mailboxId: z.string().trim().min(1).max(100).optional(),
  from: z.string().trim().min(1).max(320).optional(),
  targetAddress: z.string().trim().toLowerCase().min(1).max(320).optional(),
  targetHint: z.string().trim().max(120).optional(),
  note: z.string().trim().max(500).optional(),
  ttlSeconds: z.number().int().min(60).max(7 * 86_400).default(86_400),
});
export type CreateChannelPairingInput = z.input<typeof createChannelPairingInput>;

export const acceptChannelPairingInput = z.object({
  mailboxId: z.string().trim().min(1).max(100).optional(),
  address: z.string().trim().toLowerCase().min(1).max(320).optional(),
  greetingText: z.string().trim().max(16_384).optional(),
});
export type AcceptChannelPairingInput = z.input<typeof acceptChannelPairingInput>;

export interface ListChannelPairingsParams {
  state?: import("./types").ChannelPairingState;
  role?: "incoming" | "outgoing" | "all";
  mailboxId?: string;
  targetHint?: string;
}
