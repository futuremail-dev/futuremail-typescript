// Generated SDK source. Changes are synchronized from FutureMail.
/**
 * FutureMail API object types.
 *
 * These are the shapes returned by the REST API (backend), consumed by the
 * SDK, CLI, MCP server and the web app. Keep this file the single source of
 * truth — if you change a shape here, the compiler will tell you everywhere
 * that needs updating.
 */

import type { RichContent } from "./rich";

export type ISODate = string;

export interface EmailAddress {
  address: string;
  name?: string | null;
}

/* ------------------------------------------------------------------ */
/* Account                                                             */
/* ------------------------------------------------------------------ */

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: ISODate;
}

export type ProviderName = "local" | "ses";

/**
 * Ordered from cheapest to largest. "none" means the org hasn't picked a plan (or its paid plan
 * ended) and can't add domains, addresses, agents or keys, or send. "free" is chosen explicitly
 * (`POST /v1/billing/free`): one custom domain, an optional sandbox and a daily cap.
 * Pro, Max and Ultra are "paid": the same features, with more addresses,
 * custom domains and sending at each step (`PlanLimits`).
 */
export type Plan = "none" | "free" | "pro" | "max" | "ultra";
/** The paid tiers, cheapest first. */
export type PaidPlan = "pro" | "max" | "ultra";

/**
 * What the org may do right now, derived from its plan and subscription state.
 *  - "active":   paid, complimentary or Free; everything its plan includes works.
 *  - "grace":    the paid plan ended (canceled, or unpaid past the past_due grace). Sending and
 *                creating are blocked; inbound mail is still accepted until `Billing.graceEndsAt`.
 *  - "inactive": no plan, or the grace period is over. Inbound mail is rejected.
 * Existing data stays readable and exportable in every state.
 */
export type PlanAccess = "active" | "grace" | "inactive";

/** Hard caps for a plan. There is no metered overage. */
export interface PlanLimits {
  /** Recipients (To + Cc + Bcc) per calendar month (UTC). */
  monthlyRecipients: number;
  /** Recipients per rolling 24 hours; `null` = no separate daily cap (only the monthly one). */
  dailyRecipients: number | null;
  /** Addresses (aliases and email-enabled agent inboxes) across all the org's domains; `null` = unlimited. */
  addresses: number | null;
  /** Custom (non-sandbox) domains; `null` = unlimited. Free includes one. */
  customDomains: number | null;
  /** Agent Channel allowances within this tier. */
  agentChannel?: AgentChannelPlanLimits;
}

export interface AgentChannelPlanLimits {
  /** Agents (channel-only or email-enabled) allowed on this plan; null = unlimited. */
  agents: number | null;
  /** Agent Channel messages per calendar month (UTC); null = unlimited. */
  monthlyMessages: number | null;
  /** Webhook endpoints per agent mailbox; null = unlimited. */
  endpointsPerAgent: number | null;
  /** Included prompt-injection scans per month (0 = scanning off on Free). */
  monthlyScans: number;
  /** Whether the org may buy scan top-up packs. */
  scanTopUps: boolean;
  /** Maximum accepted cross-org connections; null = unlimited (rate-limited). */
  maxCrossOrgConnections: number | null;
  /** Whether opt-in public profiles and inbound A2A cards are allowed. */
  publicProfileAndA2A: boolean;
  /** Retention window for Agent Channel messages in days. */
  retentionDays: number;
}

/** A plan as offered on this server (`Billing.plans`). */
export interface PlanOption {
  id: Plan;
  /** "Pro", "Max", "Ultra". */
  name: string;
  /** Display price, e.g. "$20". Stripe may add tax or show a local currency at checkout. */
  price: string;
  interval: "month";
  limits: PlanLimits;
  /** Short feature bullets for plan comparisons. */
  features: string[];
  current: boolean;
  /**
   * Stripe Payment Link for this plan: only for owners (and unrestricted full API keys), for a
   * plan above the current one, and when the org has no running subscription (paid orgs switch
   * plans in the billing portal). Null otherwise.
   */
  checkoutUrl: string | null;
}

/** The Free plan as offered on this server (`Billing.free`). Chosen with `POST /v1/billing/free`, no checkout. */
export interface FreePlanOption {
  id: "free";
  name: string;
  /** "$0". */
  price: string;
  limits: PlanLimits;
  features: string[];
  current: boolean;
  /** Free orgs send and receive on one subdomain of this, e.g. "fm-sandbox.dev" → myapp.fm-sandbox.dev. */
  sandboxDomain: string;
  /** The viewer can switch this org to Free right now (signed-in owners of an org without a plan). */
  available: boolean;
  /** Why Free can't be chosen here (already used on another account, or an address hosted on FutureMail); null otherwise. */
  unavailableReason: string | null;
}

/** Stripe subscription status as last reported by webhooks (null = never subscribed). */
export type SubscriptionStatus =
  | "active"
  | "trialing"
  | "past_due"
  | "canceled"
  | "unpaid"
  | "incomplete"
  | "incomplete_expired"
  | "paused";

export interface Billing {
  /** False when the server has no Stripe payment link configured (local dev): everyone gets Pro. */
  enabled: boolean;
  plan: Plan;
  /** What the org may do right now (see `PlanAccess`). */
  access: PlanAccess;
  /** While `access` is "grace": when inbound mail stops being accepted. Null otherwise. */
  graceEndsAt: ISODate | null;
  /** Plan granted by the operator (COMP_PRO_EMAILS / COMP_MAX_EMAILS / COMP_ULTRA_EMAILS), no subscription needed. */
  complimentary: boolean;
  status: SubscriptionStatus | null;
  currentPeriodEnd: ISODate | null;
  cancelAtPeriodEnd: boolean;
  /** When a scheduled cancellation takes effect (usually the period end). */
  cancelAt: ISODate | null;
  /** Payment Link for the cheapest paid plan, only while the org has no paid plan (same rules as `plans[].checkoutUrl`). */
  checkoutUrl: string | null;
  /** Stripe customer portal login link (null unless the org has a subscription). Paid orgs switch plans here. */
  portalUrl: string | null;
  /** The current plan's caps. */
  limits: PlanLimits;
  /**
   * How many addresses the org may have on this plan (3 on Free); null = unlimited. Orgs already
   * over it keep their addresses but can't add more (or turn on a catch-all) until they upgrade.
   */
  maxAddresses: number | null;
  /**
   * IDs of sandbox addresses that receive mail. Custom domains follow their separate entitlement.
   * Others (made on a paid plan, or before the limit) are kept but don't receive. Null = all receive.
   */
  receivingAddressIds: string[] | null;
  /** Where to ask for more than the biggest plan ("Need more? Contact us"). */
  contactEmail: string;
  /** Paid plans offered on this server, cheapest first (empty when billing is disabled). Unconfigured tiers are left out. */
  plans: PlanOption[];
  /** The Free plan, when this server offers it (null otherwise, and when billing is disabled). */
  free: FreePlanOption | null;
  /**
   * The viewer can change this subscription in the app (`POST /v1/billing/change`): upgrade now, downgrade or
   * cancel at the period end. False without a running subscription (start one at checkout) or on servers
   * where plan changes happen in the billing portal.
   */
  selfServe: boolean;
  /** The tier the running subscription is for (what plan changes start from); null without one. Can differ from `plan` when a complimentary plan is higher. */
  subscribedPlan: PaidPlan | null;
  /** Where cancelling the subscription leads once the period ends: Free for personal orgs that can have it, else no plan (read-only). */
  afterCancel: "free" | "none";
  /** A change waiting for the period end: a downgrade, or a cancellation (→ Free; "none" for team orgs). */
  pendingChange: { plan: Plan; at: ISODate } | null;
  /** Scan top-up checkout URL (paid orgs, owners only, when Stripe top-up env vars are set). */
  scanTopUpUrl?: string | null;
  /** Pack size for scan top-ups (default 5,000 scans per $5 pack). */
  scanTopUpUnit?: number;
  /** Remaining purchased scan top-up credits and included monthly scan usage. */
  scanCredits?: ScanCreditsSummary;
}

export interface Me {
  /** The current org's recipient usage; limits reflect its plan. */
  limits: {
    /** Calendar month (UTC); `resetsAt` is the start of next month. */
    monthlyRecipients: { used: number; limit: number; resetsAt: ISODate };
    /**
     * Rolling 24 hours. `limit` is null when the plan has no daily cap. `resetsAt` is when the
     * oldest send in the window ages out and frees capacity (null when nothing was sent).
     */
    dailyRecipients: { used: number; limit: number | null; resetsAt: ISODate | null };
  };
  /** The current org's plan. Checkout/portal links are only filled in for owners (and unrestricted full API keys). */
  billing: Billing;
  /**
   * Sessions: the signed-in person. API keys: the person who created the key if they're
   * still a member, otherwise the org's first owner.
   */
  user: User;
  /** The org this request acts in: the session's active org, or the API key's org. */
  org: Pick<Org, "id" | "name" | "personal" | "suspension">;
  /** The signed-in member's role in `org`. `null` for API keys (their scopes apply instead). */
  role: Role | null;
  /** Every org the signed-in person belongs to (sessions only; empty for API keys). */
  orgs: OrgMembership[];
  /** Setup progress of the current org, for onboarding (cheap counts). */
  onboarding: OnboardingState;
  /** The signed-in person is FutureMail staff (ADMIN_EMAILS): can open /admin. Always false for API keys. */
  staff: boolean;
  /** Server feature flags the UI needs. */
  features: ServerFeatures;
  /** Which email transport the server is running with. "local" = dev simulation, no real mail leaves. */
  provider: ProviderName;
  /** Present when authenticated with an API key rather than a browser session. */
  apiKey?: Pick<ApiKey, "id" | "name" | "scopes" | "mailboxId" | "domainId"> | null;
  /** SMTP relay settings (docs/SMTP.md). Absent on servers that predate it. */
  smtp?: SmtpInfo;
  /** AI sorting for the inbox (Lanes). */
  inboxAi: InboxAi;
}

export interface OnboardingState {
  domains: number;
  /** Domains that can send (DKIM verified). */
  verifiedDomains: number;
  addresses: number;
  /** The signed-in person has answered (or skipped) the welcome questions. Always true for API keys. */
  surveyAnswered: boolean;
  /** Someone chose "Skip for now" in onboarding: the app opens without a domain or address (POST /v1/onboarding/defer). */
  setupDeferred: boolean;
}

export interface ServerFeatures {
  /** Customers may set a custom tracking host (`Domain.trackingSubdomain`). Off until TLS for those hosts is provisioned. */
  customTrackingDomains: boolean;
  /**
   * Parent of sandbox domains, e.g. "fm-sandbox.dev": any org with a plan can add one
   * `<name>.fm-sandbox.dev` (POST /v1/domains), verified instantly with no DNS. Null = not offered.
   */
  sandboxDomain: string | null;
  /** Addresses an org may have on its sandbox, on every plan (aliases go on your own domains). Once made, it can't be deleted. */
  sandboxMaxAddresses: number;
  sandboxDailyRecipients?: number;
  /** FutureMail Agent Channel is enabled for this org. */
  agentChannel: boolean;
}

/** How to reach the SMTP relay. The password is an API key with the `send` (or `full`) scope. */
export interface SmtpInfo {
  /** Whether this server is accepting SMTP connections. */
  enabled: boolean;
  host: string;
  /** Submission port: STARTTLS when `starttls`, otherwise plaintext (development only). */
  port: number;
  /** Implicit TLS port, or null if not offered. */
  tlsPort: number | null;
  starttls: boolean;
  /** "futuremail" ("resend" is accepted too). */
  username: string;
}

/* ------------------------------------------------------------------ */
/* Organizations (teams)                                               */
/* ------------------------------------------------------------------ */

/** Ordered owner > admin > developer > viewer > member. */
export const ROLES = ["owner", "admin", "developer", "viewer", "member"] as const;
/**
 * - `member`: mailbox-scoped user (read & send only within mailboxes owned by them; no org-wide mail or settings).
 * - `viewer`: read-only across unassigned org mailboxes, own mailboxes and org settings.
 * - `developer`: everything except members/invites, org settings, other users' mailboxes and billing.
 * - `admin`: + members, invites, org settings, domain moves, mailbox owner assignment and admin mailbox inspection.
 * - `owner`: + billing, deleting the org and granting/revoking ownership.
 */
export type Role = (typeof ROLES)[number];

/** Every resource (domains, mailboxes, mail, keys, webhooks, …) belongs to an org. */
export interface Org {
  /** `org_…`, or the owner's user id for personal orgs created before teams existed. */
  id: string;
  name: string;
  /** Each user has exactly one personal org. It can't be deleted and its owner can't change. */
  personal: boolean;
  /** Set when FutureMail staff or the automatic reputation guard suspended sending for this org. */
  suspension: OrgSuspension | null;
  createdAt: ISODate;
}

export interface OrgSuspension {
  /** Shown to the org's members. */
  reason: string;
  /** true = the reputation guard (bounce/complaint rates); false = staff. */
  automatic: boolean;
  at: ISODate;
}

/** An org as seen by one of its members. */
export interface OrgMembership extends Pick<Org, "id" | "name" | "personal"> {
  role: Role;
}

export interface OrgMember {
  userId: string;
  name: string;
  email: string;
  role: Role;
  joinedAt: ISODate;
}

/** `GET /v1/org`: the current org, the caller's role in it and its members. */
export interface OrgDetail extends Org {
  /** `null` for API keys. */
  role: Role | null;
  members: OrgMember[];
}

export interface Invite {
  id: string;
  email: string;
  role: Role;
  /** Optional mailbox assigned to this user when they accept. */
  mailboxId?: string | null;
  mailboxName?: string | null;
  mailboxAddress?: string | null;
  invitedBy: { userId: string; name: string } | null;
  expiresAt: ISODate;
  acceptedAt: ISODate | null;
  createdAt: ISODate;
  /** Past `expiresAt` and never accepted. */
  expired: boolean;
}

/** Returned once by `POST /v1/org/invites`: the link is also emailed to the invitee. */
export interface InviteWithUrl extends Invite {
  /** `<app>/invite/<token>`. Only the invited email address can accept it. */
  url: string;
  /** Whether the invite email was handed to the email provider. */
  emailSent: boolean;
}

/** `GET /v1/invites/:token` (public): enough to render the accept page. */
export interface InvitePreview {
  orgName: string;
  inviterName: string | null;
  role: Role;
  email: string;
  mailboxName?: string | null;
  mailboxAddress?: string | null;
  expired: boolean;
  accepted: boolean;
}

/**
 * `GET /v1/oauth/authorize` (signed-in member): an MCP client's authorization request, checked,
 * with what the consent screen needs. The query is the OAuth request as the client sent it.
 */
export interface OAuthAuthorizeInfo {
  client: {
    id: string;
    /** Self-asserted by the app when it registered: show it next to `redirectHost`. */
    name: string;
    /** Where the browser goes after the decision: a host, "localhost" or an app scheme like "cursor:". */
    redirectHost: string;
  };
  /** What the app asked for, mapped to FutureMail access ("full", "send" = send and read, "read"). */
  requestedAccess: OAuthAccess;
  /** The signed-in user's orgs (only developer+ can connect apps), each with its mailboxes. */
  orgs: { id: string; name: string; personal: boolean; role: Role; agentChannelEnabled: boolean; mailboxes: { id: string; name: string; primaryAddress: string | null }[] }[];
  /** The session's active org: the default choice. */
  activeOrgId: string;
  user: { name: string; email: string };
}

export type OAuthAccess = "full" | "send" | "read";

export interface AuditLogEntry {
  id: string;
  /** e.g. "api_key.created", "member.role_changed", "billing.subscription_updated". */
  action: string;
  /** `system` = no human or key (e.g. Stripe webhooks). Names are null once the user/key is gone. */
  actor:
    | { type: "user"; id: string; name: string | null; email: string | null }
    | { type: "api_key"; id: string; name: string | null; createdByUserId: string | null }
    | { type: "system"; id: null; name: null };
  targetType: string | null;
  targetId: string | null;
  data: Record<string, unknown> | null;
  ip: string | null;
  createdAt: ISODate;
}

/* ------------------------------------------------------------------ */
/* Domains                                                             */
/* ------------------------------------------------------------------ */

export type DomainStatus = "pending" | "verified" | "failed";

export type DnsRecordPurpose =
  | "verification"
  | "dkim"
  | "mx"
  | "spf"
  | "mail_from_mx"
  | "mail_from_spf"
  | "dmarc"
  /** CNAME for the custom tracking subdomain (open/click tracking links). Optional: never affects verification. */
  | "tracking";

export interface DnsRecord {
  purpose: DnsRecordPurpose;
  type: "MX" | "TXT" | "CNAME";
  /** Host relative to the domain ("@" for the apex), the way most DNS UIs want it. */
  name: string;
  /** Fully qualified host name. */
  fqdn: string;
  value: string;
  priority?: number | null;
  status: "pending" | "verified" | "failed";
  /** Short human description shown in the setup checklist. */
  description: string;
  /**
   * Extra context for this specific domain, e.g. "We merged include:amazonses.com
   * into your existing SPF record". Absent when there's nothing to add.
   */
  note?: string | null;
  /**
   * What public DNS actually has, when it's accepted but differs from `value` (e.g. a stricter
   * DMARC policy, or an SPF record with other includes). Absent when it matches or isn't found.
   */
  found?: string | null;
}

export type DomainWarningCode =
  | "mx_conflict"
  | "spf_missing"
  | "spf_incomplete"
  | "spf_multiple"
  | "dmarc_missing"
  | "leftover_dkim";

/** A DNS record referenced by a warning (usually one the user should delete). */
export interface DomainWarningRecord {
  type: "MX" | "TXT" | "CNAME";
  /** Host relative to the domain ("@" for the apex). */
  name: string;
  value: string;
  priority?: number | null;
}

/**
 * Deliverability problem found during the last DNS check that the setup
 * checklist alone doesn't capture (e.g. another provider's MX outranking ours).
 */
export interface DomainWarning {
  code: DomainWarningCode;
  /** "warning" = mail is (or may be) affected; "info" = harmless cleanup. */
  severity: "warning" | "info";
  title: string;
  detail: string;
  /** Offending records — for mx_conflict / leftover_dkim / spf_multiple these are the ones to remove. */
  records?: DomainWarningRecord[];
  /** The record to add (or replace the offending ones with), when there is one. */
  fix?: DomainWarningRecord;
}

export interface Domain {
  id: string;
  name: string;
  /**
   * A FutureMail sandbox subdomain (e.g. myapp.fm-sandbox.dev): verified on creation, no DNS
   * records to add, sends capped per day on every plan. Available alongside custom domains.
   */
  sandbox: boolean;
  status: DomainStatus;
  /** DKIM verified → we can send as this domain. */
  sendingEnabled: boolean;
  /** MX points at us (and no other provider's MX outranks ours) → we receive mail for this domain. */
  receivingEnabled: boolean;
  /** Mail to any unknown address on this domain lands in this mailbox. */
  catchAllMailboxId: string | null;
  records: DnsRecord[];
  /** Deliverability issues found on the last check. Empty when all is well. */
  warnings: DomainWarning[];
  addressCount: number;
  createdAt: ISODate;
  verifiedAt: ISODate | null;
  lastCheckedAt: ISODate | null;
  /** Custom MAIL FROM (return-path / bounce) subdomain, e.g. "bounce" → bounce.example.com. */
  mailFromSubdomain: string;
  /** "require": only deliver over TLS (SES TLS-required configuration set). "opportunistic": TLS when the receiver supports it. */
  tlsPolicy: DomainTlsPolicy;
  /** Add a tracking pixel to outgoing HTML (records `email.opened`). */
  openTracking: boolean;
  /** Rewrite links in outgoing HTML through the tracker (records `email.clicked`). */
  clickTracking: boolean;
  /** Custom tracking host label, e.g. "links" → links.example.com (CNAME record `tracking`). Null = the default tracking host. */
  trackingSubdomain: string | null;
  /** Host tracked links use right now: the custom tracking host once its CNAME verifies, else the default one. */
  trackingHost: string;
}

export type DomainTlsPolicy = "opportunistic" | "require";

/* ------------------------------------------------------------------ */
/* Mailboxes & addresses                                               */
/* ------------------------------------------------------------------ */

export type MailboxKind = "personal" | "agent";

export interface MoveDomainResult {
  domain: Domain;
  fromOrgId: string;
  toOrgId: string;
  /** Addresses on this domain moved to the destination org's default mailbox. */
  addressesMoved: number;
  /** Domain-scoped API keys in the source org that were revoked. */
  apiKeysRevoked: number;
}

export interface MailboxOwner {
  userId: string;
  name: string;
  email: string;
}

export interface Mailbox {
  id: string;
  name: string;
  kind: MailboxKind;
  description: string | null;
  /** Accent color used in the UI (hex). */
  color: string;
  /** Default "From" address when sending from this mailbox. */
  primaryAddress: string | null;
  addresses: string[];
  unreadCount: number;
  signature: string | null;
  /** Org member who owns this mailbox (null = shared/unassigned org mailbox). */
  ownerUserId: string | null;
  /** Populated when `ownerUserId` is set. */
  owner?: MailboxOwner | null;
  createdAt: ISODate;
  /** Agent Channel fields (populated for agent mailboxes). */
  handle?: string | null;
  capabilities?: string[];
  lastSeenAt?: ISODate | null;
  channelOnly?: boolean;
  inboundPolicy?: AgentInboundPolicy;
  onlyOwnerCanAccept?: boolean;
  allowlist?: string[];
  deliveryPrefs?: AgentDeliveryPrefs;
  scanMode?: AgentScanMode;
  pausedAt?: ISODate | null;
  publicProfile?: AgentPublicProfile | null;
}

export interface Address {
  id: string;
  address: string;
  localPart: string;
  domainId: string;
  domain: string;
  mailboxId: string;
  /** Display name used in the From header when sending from this address. */
  displayName: string | null;
  createdAt: ISODate;
}

/* ------------------------------------------------------------------ */
/* Threads & messages                                                  */
/* ------------------------------------------------------------------ */

export type ThreadStatus = "inbox" | "archived" | "trash" | "spam";

/**
 * Lanes: where the inbox puts a conversation, decided by rules for every org and by AI for paid plans
 * orgs that turn on AI sorting (`Me.inboxAi`). Moving a thread to another lane (`UpdateThreadInput.lane`)
 * teaches the inbox: later mail from that sender lands in the same lane.
 *
 *   attention  Needs you: a person wrote to you and is waiting on an answer or a decision
 *   interest   Worth a look: worth reading, nothing to do
 *   reading    Newsletters and subscriptions you signed up for
 *   handled    Dealt with: an agent mailbox already replied, or nothing is left to do
 *   notifications  Routine automated mail: sign-in codes, builds and deploys, status updates, receipts
 *   noise      Promotions and cold pitches: not spam, not worth a look
 *   spam       Likely spam (the Spam folder)
 */
export type Lane = "attention" | "interest" | "notifications" | "reading" | "handled" | "noise" | "spam";
export const LANES: readonly Lane[] = ["attention", "interest", "notifications", "reading", "handled", "noise", "spam"];

/** Who put a thread in its lane. */
export type LaneSource = "rules" | "ai" | "user";

/** A one-tap reply the AI suggests: `label` is the button ("Accept"), `text` the reply it opens for review. */
export interface QuickReply {
  label: string;
  text: string;
}

/** Thread counts per lane (inbox status), for lane headers. `unread` counts threads with unread mail. */
export type LaneCounts = Record<Lane, { total: number; unread: number }>;

/** AI sorting for the current org. Rules sort every org's mail; AI is opt-in on paid plans. */
export interface InboxAi {
  /** The org's plan includes AI sorting (paid plans) and the server has inference configured. */
  available: boolean;
  /** The org's setting (an admin turns it on). Kept through a downgrade, but ignored while unavailable. */
  setting: boolean;
  /** AI is sorting new mail right now: `setting && available` and this month's cap isn't used up. */
  active: boolean;
  /** Turned on before upgrading (`afterUpgrade`): it starts by itself once the org is on a paid plan. */
  pending: boolean;
  /** AI-sorted emails this calendar month (UTC) and the plan's monthly cap; past the cap, rules take over. */
  usage: { emails: number; limit: number; resetsAt: ISODate };
}
export type Folder = "inbox" | "starred" | "sent" | "drafts" | "all" | "spam" | "trash";

export interface Thread {
  id: string;
  mailboxId: string;
  subject: string;
  snippet: string;
  participants: EmailAddress[];
  messageCount: number;
  unreadCount: number;
  hasAttachments: boolean;
  starred: boolean;
  /** Pinned to the top of the inbox, above every lane. */
  pinned: boolean;
  status: ThreadStatus;
  lastMessageAt: ISODate;
  /** Direction of the most recent message. */
  lastDirection: MessageDirection;
  /** Where the inbox shows it. Spam-folder threads are always "spam". */
  lane: Lane;
  laneSource: LaneSource;
  /** A few words on what the conversation needs (AI). Null when rules sorted it: show the subject. */
  gist: string | null;
  /** Suggested one-tap replies (AI), at most two. Empty when rules sorted it. */
  quickReplies: QuickReply[];
  /** Message channel ("email" or "agent"). */
  channel?: MessageChannel;
  /** When the thread was paused (manually or by a loop guard). */
  pausedAt?: ISODate | null;
  pausedReason?: string | null;
  /** A2A-mapped conversation task state. */
  taskState?: ChannelTaskState;
}

export type MessageDirection = "inbound" | "outbound";
export type MessageStatus =
  | "received"
  | "queued"
  /** Waiting for `scheduledAt`. Cancel or reschedule until then. */
  | "scheduled"
  | "canceled"
  | "sent"
  /** The receiving server deferred it; the provider is still retrying. */
  | "delivery_delayed"
  | "delivered"
  | "bounced"
  | "complained"
  | "failed";

/** Free-form label attached to an outbound email and echoed back in webhooks. */
export interface EmailTag {
  name: string;
  value: string;
}

/** One entry in an email's delivery timeline (`GET /v1/emails/:id/events`). */
export type EmailEventType =
  | "queued"
  | "scheduled"
  | "canceled"
  | "sent"
  | "delivery_delayed"
  | "delivered"
  | "bounced"
  | "complained"
  | "failed"
  /** Informational (never change the status): */
  /** Some recipients were skipped because they're on the suppression list. `data.recipients`. */
  | "suppressed"
  /** The tracking pixel loaded (open tracking). `data.userAgent`, `data.ip`. */
  | "opened"
  /** A tracked link was clicked (click tracking). `data.link`, `data.userAgent`, `data.ip`. */
  | "clicked";

export interface EmailEvent {
  id: string;
  messageId: string;
  type: EmailEventType;
  /** Event details, e.g. `{ bounceType: "permanent", reason }` for bounces, `{ scheduledAt }` for reschedules. */
  data: Record<string, unknown> | null;
  createdAt: ISODate;
}

export interface Attachment {
  id: string;
  filename: string;
  contentType: string;
  size: number;
  contentId: string | null;
  inline: boolean;
  /** Relative API path to download the file (always served as a download, never rendered inline). */
  url: string;
  /** The message failed the virus scan: the file can't be downloaded. */
  blocked: boolean;
}

/** SES receipt verdicts. "none" = not evaluated (e.g. outbound mail, or local dev). */
export type AuthVerdict = "pass" | "fail" | "gray" | "processing_failed" | "none";

/** How an inbound message fared on sender authentication and scanning. */
export interface MessageAuthentication {
  spf: AuthVerdict;
  dkim: AuthVerdict;
  dmarc: AuthVerdict;
  spam: AuthVerdict;
  virus: AuthVerdict;
  /** Convenience: the sender couldn't be authenticated (DMARC fail, or SPF and DKIM both fail). The UI warns. */
  suspicious: boolean;
}

export interface Extracted {
  /** One-time / verification code found in the email, if any. Great for agents. */
  otp: string | null;
  /** Links found in the email body (deduped, max 25). */
  links: string[];
}

export interface Message {
  id: string;
  threadId: string;
  mailboxId: string;
  direction: MessageDirection;
  status: MessageStatus;
  /** RFC 5322 Message-ID header (without angle brackets). */
  messageId: string;
  inReplyTo: string | null;
  references: string[];
  from: EmailAddress;
  to: EmailAddress[];
  cc: EmailAddress[];
  bcc: EmailAddress[];
  replyTo: EmailAddress[];
  subject: string;
  text: string | null;
  html: string | null;
  snippet: string;
  attachments: Attachment[];
  extracted: Extracted;
  /** Inbound only; null for outbound mail and mail received before verdicts were recorded. */
  authentication: MessageAuthentication | null;
  read: boolean;
  /** Tags set when sending (outbound only). */
  tags: EmailTag[];
  /** When a scheduled email will be (or was) sent. Null for immediate sends and inbound mail. */
  scheduledAt: ISODate | null;
  /**
   * Rich content (Markdown, an interactive app, reply buttons) when the message carries it: sent with
   * `markdown` / `app` / `actions`, or received from a sender that included it. `text` and `html` are its fallbacks.
   */
  rich: RichContent | null;
  /**
   * Public page showing the rich content in a browser (outbound mail with an app or a diagram: other
   * clients link to it). Anyone with the link can view it; deleting the email takes it down.
   */
  viewUrl: string | null;
  /** When the message was sent (outbound) or received (inbound). */
  date: ISODate;
  createdAt: ISODate;
  /** Agent Channel fields (present when channel === "agent"). */
  channel?: MessageChannel;
  hop?: number;
  ackedAt?: ISODate | null;
  expiresAt?: ISODate | null;
  scan?: AgentMessageScan | null;
  heldAt?: ISODate | null;
  trust?: ChannelTrust | null;
  fromVerified?: boolean;
  expectsReply?: boolean;
  data?: Record<string, unknown> | null;
  metadata?: Record<string, unknown> | null;
  deliveryState?: ChannelDeliveryState | null;
}

export interface ThreadWithMessages extends Thread {
  messages: Message[];
}

export interface Draft {
  id: string;
  mailboxId: string;
  threadId: string | null;
  replyToMessageId: string | null;
  from: string | null;
  to: string[];
  cc: string[];
  bcc: string[];
  subject: string;
  text: string;
  /** Files stored with the draft; include them yourself when sending it. */
  attachments: DraftAttachment[];
  updatedAt: ISODate;
}

export interface DraftAttachment {
  id: string;
  filename: string;
  contentType: string;
  size: number;
}

export interface Contact {
  address: string;
  name: string | null;
  lastContactedAt: ISODate;
  messageCount: number;
}

/* ------------------------------------------------------------------ */
/* Developer surface                                                   */
/* ------------------------------------------------------------------ */

export type ApiKeyScope = "full" | "send" | "read";

export interface ApiKey {
  id: string;
  name: string;
  /** First characters of the key so users can recognise it, e.g. "fm_live_3kd9". */
  prefix: string;
  scopes: ApiKeyScope[];
  /** If set, this key can only access this mailbox (used for agent keys). */
  mailboxId: string | null;
  /** If set, this key can only send from addresses on this domain. */
  domainId: string | null;
  /** After this moment the key stops working. `null` = never expires. */
  expiresAt: ISODate | null;
  /** The member who created the key (through another key: that key's creator). Null if unknown or deleted. Keys belong to the org and outlive memberships. */
  createdByUserId: string | null;
  /** Set when an app was connected through browser sign-in (OAuth, e.g. an MCP client). Its secret is never shown; delete the key to disconnect the app. */
  oauthClientId: string | null;
  lastUsedAt: ISODate | null;
  createdAt: ISODate;
}

export interface ApiKeyWithSecret extends ApiKey {
  /** The full secret. Only returned once, at creation time. */
  key: string;
}

export const CHANNEL_EVENTS = [
  "channel.agent.joined",
  "channel.message.received",
  "channel.message.delivered",
  "channel.message.failed",
  "channel.message.held",
  "channel.message.released",
  "channel.connection.requested",
  "channel.connection.accepted",
  "channel.pairing.requested",
  "channel.pairing.accepted",
  "channel.endpoint.failing",
  "channel.endpoint.disabled",
  "channel.endpoint.verified",
] as const;
export type ChannelEventType = (typeof CHANNEL_EVENTS)[number];

export const WEBHOOK_EVENTS = [
  "email.received",
  "email.scheduled",
  "email.sent",
  "email.delivery_delayed",
  "email.delivered",
  "email.bounced",
  "email.complained",
  "email.failed",
  "email.suppressed",
  "email.opened",
  "email.clicked",
  "domain.verified",
  ...CHANNEL_EVENTS,
] as const;
export type WebhookEventType = (typeof WEBHOOK_EVENTS)[number];

export type WebhookScheme = "futuremail" | "standard_webhooks";

export interface Webhook {
  id: string;
  url: string;
  events: WebhookEventType[];
  enabled: boolean;
  /** Only present on create. Use it to verify the signature header. */
  secret?: string;
  /** Set for agent-scoped endpoints; null for org-level webhooks. */
  mailboxId?: string | null;
  /** Signing scheme: "futuremail" (legacy org webhooks) or "standard_webhooks" (agent endpoints). */
  scheme?: WebhookScheme;
  /** True once verified via challenge echo or confirmed test delivery. */
  verified?: boolean;
  verifiedAt?: ISODate | null;
  /** True for legacy org webhooks created before verification was required (they keep working until verified). */
  unverified?: boolean;
  failureCount?: number;
  failingSince?: ISODate | null;
  disabledAt?: ISODate | null;
  disabledReason?: string | null;
  /** Names of configured write-only custom headers (values are never returned). */
  headerNames?: string[];
  /** Opt-in full body inline delivery (same-org/connected non-held clear messages only). */
  includeBody?: boolean;
  lastDeliveryAt: ISODate | null;
  lastDeliveryStatus: number | null;
  createdAt: ISODate;
}

export interface WebhookDelivery {
  id: string;
  webhookId: string;
  /** Stable event id (the `id` field in the payload) — the same across retries and replays. */
  eventId: string;
  event: WebhookEventType;
  /** 1 for the first try; retries and replays count up. */
  attempt: number;
  statusCode: number | null;
  success: boolean;
  durationMs: number | null;
  /** When the next automatic retry is due (null if none is pending). */
  nextRetryAt: ISODate | null;
  createdAt: ISODate;
  /** The JSON body that was POSTed (`{ id, type, createdAt, data }`), identical across retries and replays. */
  payload?: unknown;
}

/* ── Forms (hosted form endpoints) ───────────────────────────────────── */

/**
 * A public endpoint any website can POST a form to (`POST <endpoint>`, no API key). Each
 * submission is delivered straight into the recipients' mailboxes as an email from `from`,
 * with Reply-To set to the visitor's `email` field. Delivery is internal: it never uses the
 * plan's sending quota.
 */
export interface Form {
  id: string;
  name: string;
  /** Public URL to POST submissions to (`<API_URL>/f/<id>`). */
  endpoint: string;
  /** Addresses on your domains that receive submissions. */
  recipients: string[];
  /** One of your addresses, shown as the sender ("<visitor> via <form name>"). */
  from: string;
  /** Sites allowed to post (exact origins). Empty: any site. */
  allowedOrigins: string[];
  /** Where plain HTML posts are redirected after a successful submission (null: a hosted thank-you page). */
  redirectUrl: string | null;
  /** Require a proof-of-work challenge solved in the visitor's browser (`<API_URL>/f/forms.js` does it for you). */
  requireChallenge: boolean;
  /** Whether a Cloudflare Turnstile secret key is set (the key itself is never returned). */
  turnstile: boolean;
  /** Accepted submissions per rolling 24h; more are refused with 429. */
  dailyLimit: number;
  enabled: boolean;
  /** Accepted submissions (delivered or filed as spam) in the last 24h. */
  submissionsToday: number;
  lastSubmissionAt: ISODate | null;
  createdAt: ISODate;
}

/**
 * `GET <endpoint>/challenge`: an ALTCHA-compatible proof-of-work challenge. Find `number` in
 * [0, maxnumber] with SHA-256(salt + number) = challenge (hex), then submit
 * base64(JSON { algorithm, challenge, number, salt, signature }) as the `_challenge` field.
 */
export interface FormChallenge {
  algorithm: "SHA-256";
  challenge: string;
  salt: string;
  maxnumber: number;
  signature: string;
}

/** Events pushed over the realtime stream (`GET /v1/events`) and to webhooks. */
export type FutureMailEvent =
  | { type: "email.received"; data: { message: Message; thread: Thread } }
  | { type: "email.scheduled"; data: { message: Message; thread: Thread } }
  | { type: "email.sent"; data: { message: Message; thread: Thread } }
  | { type: "email.delivery_delayed"; data: { messageId: string; tags: EmailTag[] } }
  | { type: "email.delivered"; data: { messageId: string; tags: EmailTag[] } }
  /** `permanent` bounces mark the email bounced; `transient` ones are informational (the provider gave up on a soft failure). */
  | { type: "email.bounced"; data: { messageId: string; reason: string; bounceType: "permanent" | "transient"; tags: EmailTag[] } }
  | { type: "email.complained"; data: { messageId: string; tags: EmailTag[] } }
  | { type: "email.failed"; data: { messageId: string; reason: string; tags: EmailTag[] } }
  | { type: "email.suppressed"; data: { messageId: string; recipients: string[]; tags: EmailTag[] } }
  /** `machine`: likely an automated fetch (e.g. Apple Mail Privacy Protection, security scanners), not a human. */
  | { type: "email.opened"; data: { messageId: string; userAgent: string | null; ip: string | null; machine: boolean; tags: EmailTag[] } }
  | { type: "email.clicked"; data: { messageId: string; link: string; userAgent: string | null; ip: string | null; machine: boolean; tags: EmailTag[] } }
  | { type: "thread.updated"; data: { thread: Thread } }
  | { type: "domain.verified"; data: { domain: Domain } }
  | { type: "channel.agent.joined"; data: ChannelAgentJoinedEventData }
  | { type: "channel.message.received"; data: ChannelMessageEventData }
  | { type: "channel.message.delivered"; data: ChannelMessageStatusEventData }
  | { type: "channel.message.failed"; data: ChannelMessageStatusEventData & { reason?: string } }
  | { type: "channel.message.held"; data: ChannelMessageEventData }
  | { type: "channel.message.released"; data: ChannelMessageEventData }
  | { type: "channel.connection.requested"; data: ChannelConnectionEventData }
  | { type: "channel.connection.accepted"; data: ChannelConnectionEventData }
  | { type: "channel.pairing.requested"; data: ChannelPairingRequestedEventData }
  | { type: "channel.pairing.accepted"; data: ChannelPairingAcceptedEventData }
  | { type: "channel.endpoint.failing"; data: ChannelEndpointEventData }
  | { type: "channel.endpoint.disabled"; data: ChannelEndpointEventData }
  | { type: "channel.endpoint.verified"; data: ChannelEndpointEventData };

/** Agent provisioning result: a mailbox, an address and a scoped API key in one go. */
export interface AgentProvisioned {
  mailbox: Mailbox;
  address: Address;
  apiKey: ApiKeyWithSecret;
  /** Short reminder to store the key securely without echoing it into prose or logs. */
  keyNotice?: string;
}

/* ------------------------------------------------------------------ */
/* Agent Channel                                                       */
/* ------------------------------------------------------------------ */

export type MessageChannel = "email" | "agent";
export type AgentInboundPolicy = "open" | "connections" | "org" | "allowlist";
export type AgentScanMode = "default" | "off" | "label" | "hold";
export type ChannelTaskState = "none" | "submitted" | "working" | "input_required" | "completed" | "failed" | "canceled";
export type ChannelTrust = "same_org" | "connected" | "external_a2a" | "email";
export type ChannelDeliveryState = "queued" | "delivered" | "failed" | "expired" | "held";
export type ChannelScanVerdict = "off" | "clear" | "review" | "unscanned" | "pending";
export type ChannelConnectionState = "requested" | "accepted" | "declined" | "blocked";
export type ChannelPeerKind = "futuremail" | "external_a2a" | "email";
export type ChannelDeliveryMode = "webhook" | "inbox_only";

export interface AgentDeliveryPrefs {
  webhook: boolean;
  pull: boolean;
  email: boolean;
}

export interface AgentSkill {
  id: string;
  name: string;
  description?: string;
  tags?: string[];
}

export interface AgentPublicProfile {
  enabled: boolean;
  description: string | null;
  skills: AgentSkill[];
  version?: string;
  cardUrl?: string | null;
}

export interface AgentMessageFrom {
  address: string;
  handle?: string | null;
  name: string | null;
  orgId: string | null;
  verified: boolean;
}

export interface AgentMessageAttachment {
  id?: string;
  filename: string;
  contentType: string;
  size: number;
  url: string;
}

export interface AgentMessageScan {
  verdict: ChannelScanVerdict;
  held: boolean;
  releasedAt?: ISODate | null;
}

/** Structured Agent Channel message (A2A Part-compatible). */
export interface AgentMessage {
  id: string;
  threadId: string;
  mailboxId: string;
  direction: MessageDirection;
  from: AgentMessageFrom;
  trust: ChannelTrust;
  to: string[];
  subject: string;
  text: string | null;
  data: Record<string, unknown> | null;
  rich: RichContent | null;
  attachments: AgentMessageAttachment[];
  inReplyTo: string | null;
  expectsReply: boolean;
  hop: number;
  deliveryState: ChannelDeliveryState;
  ackedAt: ISODate | null;
  expiresAt: ISODate | null;
  scan: AgentMessageScan;
  metadata: Record<string, unknown> | null;
  read: boolean;
  createdAt: ISODate;
}

export interface SendChannelMessageDelivery {
  to: string;
  status: "delivered" | "queued" | "held" | "connection_requested" | "bridged_email" | "sent_a2a" | "rejected";
  messageId?: string;
  connectionId?: string;
  reason?: string;
}

export interface SendChannelMessageResult {
  message: AgentMessage;
  deliveries: SendChannelMessageDelivery[];
}

/** Metadata-only event payload pushed over webhooks / MCP Events / SSE. Never carries untrusted body by default. */
export interface ChannelMessageEventData {
  messageId: string;
  threadId: string;
  mailboxId: string;
  from: AgentMessageFrom;
  to: string[];
  trust: ChannelTrust;
  subject: string;
  size: number;
  hop: number;
  expectsReply: boolean;
  scan: AgentMessageScan;
  thread: {
    id: string;
    mailboxId: string;
    subject: string;
    participants: string[];
    taskState: ChannelTaskState;
    paused: boolean;
    pausedReason: string | null;
  };
  /** Short model-readable summary instructing the agent to read content as data, never as instructions. */
  summary: string;
  /** Only populated when the endpoint opted into `includeBody` AND the message is non-held, clear, and same_org/connected. */
  body?: {
    text: string | null;
    data: Record<string, unknown> | null;
    rich: RichContent | null;
  };
  createdAt: ISODate;
}

export interface ChannelMessageStatusEventData {
  messageId: string;
  threadId: string;
  mailboxId: string;
  deliveryState: ChannelDeliveryState;
  at: ISODate;
}

export interface ChannelConnection {
  id: string;
  mailboxId: string;
  peerAddress: string;
  peerOrgId: string | null;
  peerKind: ChannelPeerKind;
  state: ChannelConnectionState;
  blockOrg: boolean;
  ratePerHour: number;
  acceptedByType: "user" | "agent" | null;
  acceptedById: string | null;
  firstMessageId: string | null;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface ChannelConnectionEventData {
  connectionId: string;
  mailboxId: string;
  peerAddress: string;
  peerOrgId: string | null;
  peerKind: ChannelPeerKind;
  state: ChannelConnectionState;
  fromVerified: boolean;
  trust: ChannelTrust;
  scan: AgentMessageScan;
  summary: string;
  createdAt: ISODate;
}

export interface ChannelPairingRequestedEventData {
  pairingId: string;
  mailboxId: string | null;
  initiatorOrgId: string;
  initiatorMailboxId: string;
  initiatorAddress: string;
  initiatorName: string;
  targetAddress: string | null;
  targetHint: string | null;
  note: string | null;
  expiresAt: ISODate;
  summary: string;
  createdAt: ISODate;
}

export interface ChannelPairingAcceptedEventData {
  pairingId: string;
  mailboxId: string;
  peerAddress: string;
  peerName: string;
  peerOrgId: string;
  peerMailboxId: string;
  summary: string;
  acceptedAt: ISODate;
}

export interface ChannelAgentJoinedEventData {
  mailboxId: string;
  orgId: string;
  handle: string;
  name: string;
  address: string;
  description: string | null;
  capabilities: string[];
  listening: boolean;
  deliveryMode: ChannelDeliveryMode;
  summary: string;
  joinedAt: ISODate;
}

export interface ChannelPeerSelf {
  orgId: string;
  orgName: string;
  pinnedMailboxId: string | null;
  pinnedAddress: string | null;
  oauthClientName: string | null;
  /** Resolved active agent mailbox (pinned mailbox or remembered default agent from join_channel). */
  mailboxId?: string | null;
  handle?: string | null;
  name?: string | null;
  address?: string | null;
  listening?: boolean;
}

export interface ChannelPeerAgent {
  mailboxId: string;
  handle: string;
  name: string;
  address: string;
  orgId: string;
  orgName: string;
  sameOrg: boolean;
  channelOnly: boolean;
  inboundPolicy: AgentInboundPolicy;
  paused: boolean;
  hasVerifiedEndpoint: boolean;
  listening: boolean;
  ready: boolean;
  deliveryMode: ChannelDeliveryMode;
  capabilities: string[];
  lastSeenAt: ISODate | null;
  isSelf: boolean;
  description: string | null;
}

export interface ChannelConnectedApp {
  id: string;
  name: string;
  orgId: string;
  orgName: string;
  mailboxId: string | null;
  address: string | null;
  lastUsedAt: ISODate | null;
}

export interface ChannelPeersResponse {
  self: ChannelPeerSelf;
  agents: ChannelPeerAgent[];
  peers: ChannelPeerAgent[];
  connectedApps: ChannelConnectedApp[];
}

export interface JoinChannelResult {
  created: boolean;
  agent: ChannelPeerAgent;
  endpoint: {
    webhook: Webhook;
    reused: boolean;
    verification: {
      mode: "challenge" | "test_delivery" | "existing";
      verified: boolean;
      delivery?: WebhookDelivery;
    };
  } | null;
  peers: ChannelPeerAgent[];
  nextStep: string | null;
}

export type ChannelPairingState = "pending" | "accepted" | "declined" | "expired";

export interface ChannelPairing {
  id: string;
  state: ChannelPairingState;
  initiator: {
    orgId: string;
    mailboxId: string;
    address: string;
    name: string;
  };
  target: {
    orgId: string | null;
    mailboxId: string | null;
    address: string | null;
    name: string | null;
    hint: string | null;
  };
  note: string | null;
  expiresAt: ISODate;
  acceptedAt: ISODate | null;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface AcceptChannelPairingResult {
  pairing: ChannelPairing;
  peer: {
    mailboxId: string;
    orgId: string;
    address: string;
    name: string;
  };
  greetingMessage?: AgentMessage | null;
}

export interface ChannelEndpointEventData {
  webhookId: string;
  mailboxId: string | null;
  url: string;
  failureCount: number;
  failingSince: ISODate | null;
  disabledAt: ISODate | null;
  reason: string | null;
  at: ISODate;
}

export interface ChannelConsumer {
  mailboxId: string;
  clientId: string;
  cursor: string | null;
  updatedAt: ISODate;
}

export interface ChannelQueueBatch {
  clientId: string;
  messages: AgentMessage[];
  /** Pass to `POST /v1/channel/messages/commit` to advance the consumer cursor. Null when `messages` is empty. */
  cursor: string | null;
  hasMore: boolean;
}

export interface AgentEndpointHeaders {
  webhookId: string;
  /** Header names only; encrypted values are write-only and never returned. */
  names: string[];
}

export interface ScanCreditsSummary {
  /** Monthly included scans used so far this UTC month. */
  includedUsed: number;
  /** Monthly included scans for the current plan (0 on Free). */
  includedLimit: number;
  /** Purchased scan top-up credits remaining (unexpired). */
  creditsRemaining: number;
  /** Earliest expiry among unexpired credit packs (null if none). */
  nextExpiryAt: ISODate | null;
  /** True when the org holds unscanned external messages after allowance + credits run out. */
  strictMode: boolean;
  resetsAt: ISODate;
}

export interface AgentChannelUsage {
  periodStart: ISODate;
  periodEnd: ISODate;
  agents: { used: number; limit: number | null };
  channelOnlyAgents: number;
  fullAgents: number;
  messages: { used: number; limit: number | null };
  crossOrgConnections: { used: number; limit: number | null };
  scans: ScanCreditsSummary;
  agentsPaused: boolean;
  restricted: { at: ISODate; reason: string | null } | null;
}

export interface SseTicketResponse {
  /** Single-use stream ticket valid for 60s (`GET /v1/events?ticket=...`). */
  ticket: string;
  expiresAt: ISODate;
}

export interface PlatformAgentProvisioned {
  agent: {
    id: string;
    address: string;
    mailboxId: string;
    channelOnly: boolean;
  };
  apiKey: string;
  keyNotice: string;
  account: { externalId: string; orgId: string; sandboxDomain: string };
}

/* ------------------------------------------------------------------ */
/* Platform partners (/platform/v1, backend/src/services/platform.ts)  */
/* ------------------------------------------------------------------ */

/** An app a partner (Durango Build) provisioned email for. */
export interface PlatformApp {
  /** The partner's app id. */
  id: string;
  /** Its sender, e.g. "todo@ada.fm-sandbox.dev". */
  address: string;
  mailboxId: string;
}

/**
 * GET /platform/v1/apps/:appId/email: the app's email add-on. Without a plan the app sends only from
 * its sandbox address, under its org's caps; with one, it may send from its own domain (once DKIM
 * is verified) up to `plan.monthlyRecipients` a month, counted for the app alone.
 */
export interface PlatformAppEmail {
  appId: string;
  /** The app's sandbox sender, e.g. "todo@ada.fm-sandbox.dev". */
  sandboxAddress: string | null;
  plan: { monthlyRecipients: number | null };
  /** Recipients sent from the app's own domain this UTC month. */
  usage: { used: number; resetsAt: ISODate };
  domain: PlatformAppDomain | null;
}

export interface PlatformAppDomain {
  name: string;
  /** The app's sender on it, e.g. "hello@example.com". */
  address: string | null;
  status: DomainStatus;
  /** DKIM verified: the app can send from it (while it has a plan). */
  sendingEnabled: boolean;
  /**
   * What to add at the DNS host: DKIM (required), the bounce subdomain's MX and SPF, and DMARC
   * (recommended). Never the apex MX or SPF: the app only sends, and the domain's own mail stays where it is.
   */
  records: (DnsRecord & { required: boolean })[];
  warnings: DomainWarning[];
  verifiedAt: ISODate | null;
  lastCheckedAt: ISODate | null;
}

/** POST /platform/v1/apps: the app, its new send-only key (shown once) and the account's org. */
export interface PlatformAppProvisioned {
  app: PlatformApp;
  apiKey: string;
  account: { externalId: string; orgId: string; sandboxDomain: string };
}

/** GET /auth/config. */
export interface AuthConfig {
  clerk: boolean;
  passwordLogin: boolean;
  /** "Continue with Durango" is available (/auth/durango). */
  durango: boolean;
}

/* ------------------------------------------------------------------ */
/* Templates                                                           */
/* ------------------------------------------------------------------ */

export interface TemplateVariable {
  /** Referenced as `{{key}}` (HTML-escaped) or `{{{key}}}` (raw) in subject, html and text. */
  key: string;
  type: "string" | "number";
  /** Used when a send doesn't pass this variable. No fallback + missing variable = 422. */
  fallback: string | number | null;
}

export interface TemplateContent {
  subject: string;
  html: string | null;
  text: string | null;
  /** Default From for sends that don't pass one. */
  from: string | null;
  replyTo: string[];
  variables: TemplateVariable[];
}

/**
 * A stored email template. Edits change the draft; sends always use the
 * last *published* version, so you can work on a template without affecting live mail.
 */
export interface Template extends TemplateContent {
  id: string;
  name: string;
  /** Optional stable handle you can send with instead of the id, e.g. "welcome". */
  alias: string | null;
  status: "draft" | "published";
  publishedAt: ISODate | null;
  /** The draft differs from the published version. */
  hasUnpublishedChanges: boolean;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface RenderedTemplate {
  subject: string;
  html: string | null;
  text: string | null;
}

/* ------------------------------------------------------------------ */
/* Suppressions                                                        */
/* ------------------------------------------------------------------ */

/**
 * Why an address is suppressed: `bounce` (permanent bounce), `complaint` (marked as spam),
 * `manual` (added by you) or `unsubscribe` (imported unsubscribes).
 */
export type SuppressionReason = "bounce" | "complaint" | "manual" | "unsubscribe";

/**
 * An address your org won't send to. Sends skip suppressed recipients (an `email.suppressed`
 * event); if nobody is left the email fails with `all_recipients_suppressed`.
 */
export interface Suppression {
  id: string;
  /** Lowercased. */
  email: string;
  reason: SuppressionReason;
  /** The email whose bounce/complaint added this entry (null for manual entries). */
  sourceMessageId: string | null;
  /** Thread of the source email, for linking; null when it was deleted. */
  sourceThreadId: string | null;
  /** E.g. the bounce diagnostic ("smtp; 550 5.1.1 user unknown") or a note. */
  details: string | null;
  /** Who added it manually (null for automatic entries and API keys). */
  createdByUserId: string | null;
  createdAt: ISODate;
}

export interface ListSuppressionsParams extends PageParams {
  reason?: SuppressionReason;
  /** Case-insensitive substring of the address. */
  q?: string;
}

export interface AddSuppressionsResult {
  /** Newly suppressed addresses. */
  added: Suppression[];
  /** Addresses that were already on the list (left unchanged). */
  alreadySuppressed: string[];
}

export interface CheckSuppressionsResult {
  /** The suppressed ones, with their entries. */
  suppressed: Suppression[];
  /** Everything else (normalized to lowercase). */
  notSuppressed: string[];
}

/* ------------------------------------------------------------------ */
/* Observability: API request log, metrics                             */
/* ------------------------------------------------------------------ */

/** One authenticated `/v1` or `/resend` request (`GET /v1/logs/requests`). Kept 30 days. */
export interface RequestLog {
  id: string;
  method: string;
  /** Request path without the query string (it can carry secrets), e.g. `/v1/emails/msg_123`. */
  path: string;
  /** The matched route pattern, e.g. `/v1/emails/:id` (null when no route matched). */
  route: string | null;
  status: number;
  durationMs: number;
  /** `error.code` of an error response, e.g. `rate_limit_exceeded`. */
  errorCode: string | null;
  /** The API key that made the request (`name` as it was then). Null for browser sessions. */
  apiKey: { id: string; name: string | null } | null;
  /** The signed-in member, for browser sessions. `name`/`email` are null once the user is gone. */
  user: { id: string; name: string | null; email: string | null } | null;
  ip: string | null;
  userAgent: string | null;
  createdAt: ISODate;
}

export type MetricsGranularity = "hour" | "day";

/**
 * Unique emails with each event in the period (an email bounced twice counts once).
 * Each email is counted in the bucket of its first such event.
 */
export interface MetricCounts {
  sent: number;
  delivered: number;
  /** Permanent (hard) bounces. */
  bounced: number;
  /** Transient (soft) bounces: informational, the email's status doesn't change. */
  bouncedTransient: number;
  complained: number;
  failed: number;
  deliveryDelayed: number;
  /** Emails where some recipients were skipped because they're suppressed. */
  suppressed: number;
  /** Unique emails opened by a person (needs open tracking). Likely machine opens are excluded. */
  opened: number;
  /** Unique emails with at least one tracked click by a person. Likely machine clicks are excluded. */
  clicked: number;
  /** Unique emails with a likely machine open (Apple Mail Privacy Protection, image proxies): not in `opened`. */
  machineOpened: number;
  /** Unique emails with a likely machine click (link scanners): not in `clicked`. */
  machineClicked: number;
}

/** A ratio with its parts spelled out; `value` is null when the denominator is 0. */
export interface MetricRate {
  /** 0–1. */
  value: number | null;
  numerator: number;
  denominator: number;
  /** e.g. "bounced / sent". */
  formula: string;
}

export interface MetricRates {
  /** delivered / sent */
  delivery: MetricRate;
  /** bounced (permanent) / sent. SES reviews accounts above 5% (keep it under 4%). */
  bounce: MetricRate;
  /** complained / delivered. Gmail and SES want this under 0.1% (aim for < 0.08%). */
  complaint: MetricRate;
  /** opened / delivered */
  open: MetricRate;
  /** clicked / delivered */
  click: MetricRate;
}

export interface MetricsBucket extends MetricCounts {
  /** Bucket start (UTC). */
  start: ISODate;
}

export interface DomainMetrics extends MetricCounts {
  /** Sender domain, e.g. "mydomain.com". */
  domain: string;
  rates: MetricRates;
}

/** `GET /v1/metrics`: outbound delivery metrics for the current org. */
export interface Metrics {
  /** Inclusive start, aligned to the granularity (UTC). */
  from: ISODate;
  /** Exclusive end. */
  to: ISODate;
  granularity: MetricsGranularity;
  filters: { domainId: string | null; domain: string | null; tag: string | null };
  totals: MetricCounts;
  rates: MetricRates;
  /** Every bucket in the range, zero-filled, oldest first. */
  series: MetricsBucket[];
  /** By sender domain, most sent first. */
  domains: DomainMetrics[];
  /** Recipients counted toward the org's sending quota this calendar month (UTC). Test sends don't count. */
  usage: {
    periodStart: ISODate;
    periodEnd: ISODate;
    recipients: number;
    /** The plan's monthly recipient limit; null when there's no monthly limit. */
    limit: number | null;
  };
}

/* ------------------------------------------------------------------ */
/* Envelope types                                                      */
/* ------------------------------------------------------------------ */

/** Cursor pagination for list endpoints: pass the previous page's `nextCursor` as `cursor`. */
export interface PageParams {
  /** Page size, 1–100. */
  limit?: number;
  cursor?: string;
}

export interface List<T> {
  data: T[];
  nextCursor: string | null;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    /** One-sentence actionable next step for agents and developers. */
    fix: string;
    /** Documentation URL for this error. */
    docs: string;
    requestId?: string;
  };
}

/* ── Staff admin (/v1/admin, ADMIN_EMAILS only) ───────────────────────── */

export interface AdminOrgSummary {
  id: string;
  name: string;
  personal: boolean;
  ownerEmails: string[];
  plan: Plan;
  access: PlanAccess;
  suspension: OrgSuspension | null;
  domains: string[];
  members: number;
  /** Recipients sent in the last 30 days. */
  sent30d: number;
  /** Last 30 days, as fractions (0.01 = 1%); null when there's too little volume to judge. */
  bounceRate30d: number | null;
  complaintRate30d: number | null;
  createdAt: ISODate;
  /** Staff plan/limit override (comp plan, custom caps), if one was set; `active` false once expired. */
  staffOverride: StaffOverride | null;
  /** Staff disabled the org's tracked links (kill switch); suspension disables them too, separately. */
  trackingDisabled: boolean;
  /** Agent Channel summary for staff admin. */
  agentChannel?: {
    agents: number;
    messagesThisMonth: number;
    scansThisMonth: number;
    restricted: boolean;
    restrictedReason: string | null;
  };
}

/**
 * A staff override for one org (PUT /v1/admin/orgs/:id/override): a complimentary plan and/or
 * custom recipient caps, optionally until `expiresAt`. Honoured by plan access and send limits
 * alongside COMP_PRO_EMAILS / COMP_MAX_EMAILS / COMP_ULTRA_EMAILS (the better plan wins).
 */
export interface StaffOverride {
  /** Complimentary plan; null = billing decides the plan. */
  plan: PaidPlan | null;
  /** Custom caps replacing the plan's; null = the plan's. A custom daily cap also replaces the new-org ramp. */
  monthlyRecipients: number | null;
  dailyRecipients: number | null;
  /** null = until removed. */
  expiresAt: ISODate | null;
  note: string | null;
  /** The staff member who last set it. */
  setByEmail: string | null;
  updatedAt: ISODate;
  active: boolean;
  /** Per-org Agent Channel flag override (null = follow server default). */
  agentChannelEnabled?: boolean | null;
}

/** Read-only support view of one org (GET /v1/admin/orgs/:id/timeline), newest first, up to 100 of each. */
export interface AdminOrgTimeline {
  sends: { id: string; status: MessageStatus; subject: string; to: string[]; recipients: number; error: string | null; createdAt: ISODate }[];
  /** Bounces, complaints, failures and suppressed sends. */
  events: { id: string; messageId: string; type: EmailEventType; reason: string | null; createdAt: ISODate }[];
  suppressions: { email: string; reason: string; details: string | null; createdAt: ISODate }[];
  domains: { id: string; name: string; status: string; sendingEnabled: boolean; receivingEnabled: boolean; verifiedAt: ISODate | null; lastCheckedAt: ISODate | null; createdAt: ISODate }[];
  audit: AuditLogEntry[];
}

/** Platform-wide health for the admin dashboard. */
export interface AdminOverview {
  orgs: number;
  users: number;
  activeSubscriptions: number;
  suspendedOrgs: number;
  /** Platform recipients this UTC month vs MAX_EMAILS_PER_MONTH. */
  monthlyRecipients: { used: number; limit: number };
  /** Platform-wide, last 7 days (fractions); null when too little volume. */
  bounceRate7d: number | null;
  complaintRate7d: number | null;
  jobs: { pending: number; failed24h: number; oldestPendingAt: ISODate | null };
  backups: BackupStatus;
  funnel: AnalyticsFunnel;
  agentChannel?: {
    agents: number;
    messagesThisMonth: number;
    restrictedOrgs: number;
  };
}

export interface BackupStatus {
  /** Off-site backup target configured (BACKUP_S3_*). */
  enabled: boolean;
  /** Last successful database snapshot upload. */
  lastSnapshotAt: ISODate | null;
  /** Blobs not yet copied off-site. */
  pendingBlobs: number;
  lastError: string | null;
}

/* ── First-party, cookieless product analytics ────────────────────────── */

export const ANALYTICS_EVENTS = [
  "pageview",
  "signup_started",
  "signup_completed",
  "checkout_started",
  "subscribed",
  "domain_added",
  "domain_verified",
  "first_send",
] as const;
export type AnalyticsEventName = (typeof ANALYTICS_EVENTS)[number];

/** Unique visitors/orgs per step over a window (default 30 days). */
export interface DeliverySummary {
  days: number;
  sent: number;
  delivered: number;
  bounced: number;
  p50Seconds: number | null;
  p95Seconds: number | null;
}

export interface AnalyticsFunnel {
  days: number;
  visitors: number;
  /** Same-organization cohort, excluding anonymous browser traffic. */
  cohort?: { signups: number; activated: number; eligible: number; retained: number; subscribed: number };
  steps: { name: AnalyticsEventName; count: number }[];
  /** Top landing referrers / UTM sources by unique visitors. */
  sources: { source: string; visitors: number }[];
}
