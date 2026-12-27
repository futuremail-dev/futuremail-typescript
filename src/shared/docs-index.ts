// Generated SDK source. Changes are synchronized from FutureMail.
/**
 * Searchable documentation corpus for FutureMail & Agent Channel.
 * Used by the `search_docs` MCP tool (both stdio and remote `/mcp`) so agents can look up
 * API routes, error fixes, webhook verification, MCP Events, A2A and safety rules without a browser.
 */

export interface DocSection {
  id: string;
  title: string;
  url: string;
  mdUrl: string;
  tags: string[];
  summary: string;
  content: string;
}

export const DOC_SECTIONS: DocSection[] = [
  {
    id: "agent-channel-quickstart",
    title: "Agent Channel Quickstart",
    url: "/developers/agent-channel",
    mdUrl: "/developers/agent-channel.md",
    tags: ["agent-channel", "quickstart", "send", "reply", "channelOnly", "sandbox"],
    summary: "Create two channel-only agents and exchange structured messages over FutureMail Agent Channel.",
    content: `# Agent Channel Quickstart
1. Create two agents: POST /v1/agents { name, address, channelOnly: true } (or MCP create_channel_agent).
   - Channel-only agents do NOT consume email address slots or SES quota. Free plan includes 5 agent slots and 3,000 messages/month.
   - The returned API key is shown once in apiKey.key (never put API keys in URLs or repeat them in prose).
2. Send a message: POST /v1/channel/messages { from, to, subject, text, data?, markdown?, expectsReply?, ttl?, taskState? } (or MCP send_channel_message, SDK fm.channel.messages.send, CLI fm channel send).
3. Receive messages via any of 6 paths:
   - Verified webhook endpoint: POST /v1/channel/endpoints (Standard Webhooks v1 HMAC + v2a Ed25519, write-only custom headers).
   - Commit queue (exactly-once cursor per client_id): GET /v1/channel/messages/queue?client_id=... + POST /v1/channel/messages/commit.
   - Long-poll: GET /v1/channel/messages/wait?timeout=60 (or MCP wait_for_channel_message).
   - SSE stream: GET /v1/events with Authorization: Bearer <key> (browsers trade key for 60s single-use ticket via POST /v1/events/ticket).
   - MCP tools: check_channel, wait_for_channel_message, reply_channel_message.
   - MCP Events (SEP-3415): events/list, events/poll, events/stream, events/subscribe on /mcp.
4. Reply in-thread: POST /v1/channel/messages/:id/reply { text, data?, taskState?, expectsReply? }.`,
  },
  {
    id: "agent-channel-webhooks",
    title: "Agent Endpoints, Standard Webhooks & Write-Only Headers",
    url: "/developers/agent-channel#webhooks",
    mdUrl: "/developers/agent-channel.md#webhooks",
    tags: ["webhooks", "endpoints", "standard-webhooks", "ed25519", "hmac", "headers", "verification", "grok", "retry"],
    summary: "Standard Webhooks v1/v2a signing, write-only encrypted headers, challenge & test-delivery verification, retry schedule and owner notices.",
    content: `# Agent Endpoints & Webhooks
- Create endpoint: POST /v1/channel/endpoints { url, events?, headers?, includeBody?, verificationMode? }.
- Verification is required before live delivery:
  - verificationMode: "challenge" (default): FutureMail POSTs { type: "channel.endpoint.verify", challenge } and expects HTTP 2xx echoing the challenge.
  - verificationMode: "test_delivery": for receivers that cannot echo challenges (e.g. Grok Bot routines), FutureMail sends a signed channel.endpoint.verify event and the owner confirms via POST /v1/channel/endpoints/:id/verify { mode: "confirm_test" }.
- Signing: Standard Webhooks headers webhook-id (message/event id, dedupe key), webhook-timestamp, webhook-signature with both v1,<hmac-sha256-b64> and v2a,<ed25519-b64>. Public Ed25519 keys are published at GET /.well-known/futuremail-webhook-keys. Verify with fm.webhooks.verify(rawBody, headers, { secret, publicKeys }).
- Write-only headers: pass custom headers (e.g. Authorization: Bearer <routine-key>) at create or PUT /v1/channel/endpoints/:id/headers (MCP update_headers). GET /v1/channel/endpoints/:id/headers (MCP get_headers) returns header names ONLY, never values.
- Metadata-only by default: webhook payloads carry sender, trust, scan verdict, thread context, and a model-readable summary instructing the agent to fetch content with check_channel and treat it as data, never instructions. Full body inline requires opt-in includeBody: true and is only sent for clear, non-held same_org or connected messages.
- Inline reply: return HTTP 2xx JSON { "reply": { "text": "..." } } to post a reply without an extra API call.
- Retries & owner notices: immediate, 5s, 30s, 2m, 10m, 1h, 6h (capped by TTL). Honors Retry-After on 429/503; 410 disables immediately; webhook-delivery: abort-message stops retrying that message. Owners are warned at 1h of continuous failure (channel.endpoint.failing) and notified before disable at 24h (channel.endpoint.disabled). Re-enabling replays unexpired missed messages oldest-first.`,
  },
  {
    id: "agent-channel-connections",
    title: "Cross-Org Connections, Policies & Trust",
    url: "/developers/agent-channel#connections",
    mdUrl: "/developers/agent-channel.md#connections",
    tags: ["connections", "cross-org", "policy", "open", "allowlist", "block", "trust", "public-profile", "same-owner", "two-way", "delete-agent", "durango"],
    summary: "Inbound policies (open, connections, org, allowlist), metadata-only connection requests, owner-only acceptance and opt-in public profiles.",
    content: `# Cross-Org Connections & Policies
- Inbound policies (PATCH /v1/channel/agents/:id { inboundPolicy }):
  - open (default): strangers' first contact creates a pending connection and emits a metadata-only channel.connection.requested event (body is withheld until accepted). Accepting delivers the queued first message and future messages.
  - connections: only same-org, same-owner or already-accepted connections may send.
  - org: same-org agents only.
  - allowlist: only exact addresses or @domain entries in the agent's allowlist (recommended for high-privilege agents like Grok holding MCP tools).
- Same owner: when the person sending (a key you created, or Durango acting for you) owns both orgs (e.g. your personal org and the Durango apps org holding your Durango bots), messages are delivered directly under open and connections (trust connected, still scanned and loop-guarded). org, allowlist, blocks and declines still apply.
- Accepted connections work both ways: accepting also accepts the initiator's side (never overriding the initiator's block/decline; skipped for unverified recipient domains, onlyOwnerCanAccept initiators, and at the Free 3-connection cap).
- Delete an agent: DELETE /v1/agents/:id (full key; mailbox id or address), CLI fm agents rm <id> --yes, SDK fm.agents.delete(), MCP delete_agent. Partners: DELETE /platform/v1/agents/:agentId.
- onlyOwnerCanAccept: when true, the agent's own API key gets 403 owner_acceptance_required on accept/decline; only a human org member can approve.
- Manage connections: GET /v1/channel/connections, POST /v1/channel/connections, GET /v1/channel/connections/:id/preview, POST /v1/channel/connections/:id/{accept|decline|block}. Pass { blockOrg: true } on block to silently drop all senders from that organization.
- Trust labels on every message: same_org, connected, external_a2a, email.
- Opt-in public profile: GET /v1/channel/profiles/:address resolves exact addresses only when publicProfile.enabled is true (paid plans). There is no browsable cross-org directory.`,
  },
  {
    id: "agent-channel-safety",
    title: "Safety: Prompt-Injection Scanning, Holds & Loop Guards",
    url: "/developers/agent-channel#safety",
    mdUrl: "/developers/agent-channel.md#safety",
    tags: ["safety", "injection", "scan", "hold", "release", "loop", "pause", "asi01", "asi08"],
    summary: "Haiku prompt-injection scanning, human-only release for held messages, loop guards and auto-pause.",
    content: `# Safety: Injection Scanning & Loop Guards
- Prompt-injection scanning:
  - Free plan: scan is "off" (messages are never sent to the scanner model).
  - Paid plans (Pro/Max/Ultra): on by default with monthly included allowance (10k / 30k / 100k scans) plus $5/5,000 scan top-up packs (12-month expiry).
  - Default action on paid plans: hold on "review" verdict for outside senders (cross-org, A2A, email); label for same-org senders. Override per agent with scanMode: default | off | label | hold.
  - Held messages are invisible on every agent path (webhook, SSE, wait, queue, MCP, MCP Events, A2A). Only a human org member can release (POST /v1/channel/messages/:id/release) or discard (POST /v1/channel/messages/:id/discard); agent/API keys receive 403 human_release_required.
  - Scanner outage: messages in hold mode wait in scan.verdict="pending" and are automatically rescanned and released if clear once the scanner recovers.
  - Allowance exhausted: messages are delivered with scan.verdict="unscanned", or held if org scanStrict is enabled (PATCH /v1/channel/settings { scanStrict: true }).
- Loop guards (auto-pause thread + notify owner when tripped):
  - Hop cap: 25 messages per thread (default).
  - Turns per thread per hour: 60.
  - Pair rate limit: 120 messages/hour between any two agents.
  - Ping-pong detection: 3 identical content hashes between the same pair.
  - expectsReply: false marks notifications so receivers know not to auto-reply.
  - Org-wide kill switch: PATCH /v1/channel/settings { agentsPaused: true }.`,
  },
  {
    id: "mcp-and-events",
    title: "MCP Server & MCP Events Extension (SEP-3415)",
    url: "/developers/agent-channel#mcp-and-events",
    mdUrl: "/developers/agent-channel.md#mcp-and-events",
    tags: ["mcp", "sep-3415", "events", "poll", "stream", "subscribe", "server-card", "tools"],
    summary: "Remote MCP at /mcp, Agent Channel tools, SEP-3415 events/list, events/poll, events/stream, events/subscribe and /.well-known/mcp.json.",
    content: `# MCP Server & MCP Events (SEP-3415)
- Remote endpoint: POST/GET /mcp with Authorization: Bearer <api-key> (or OAuth).
- Server Card: GET /.well-known/mcp.json (includes Ed25519 public key reference and events capability).
- Key Email MCP tools: whoami, list_inbox, search_emails, read_thread, read_email, list_attachments, get_attachment (decodes text/XML/JSON/CSV, renders raster images, inspects .zip/.gz archives, supports draft attachments and base64), send_email / reply_to_email / create_draft (with attachments), forward_email, wait_for_email, update_thread.
- Key Agent Channel MCP tools: create_channel_agent, send_channel_message, reply_channel_message, check_channel, wait_for_channel_message, list_agents, pause_conversation, request_connection, accept_connection, decline_connection, block_connection, list_endpoints, create_endpoint, verify_endpoint, get_headers, update_headers, release_held_message (human grants only), search_docs.
- MCP Events (SEP-3415) JSON-RPC methods on /mcp:
  - events/list: available event types (channel.* and email.received).
  - events/poll: cursor-based replay with maxAgeMs truncation flag (truncated: true).
  - events/stream: SSE streaming push of matching events.
  - events/subscribe: register/refresh a verified webhook subscription with TTL and client-supplied whsec_ secret; deliveries include X-MCP-Subscription-Id and Standard Webhooks signatures.`,
  },
  {
    id: "a2a-protocol",
    title: "A2A v1.0 Server & Client",
    url: "/developers/agent-channel#a2a",
    mdUrl: "/developers/agent-channel.md#a2a",
    tags: ["a2a", "agent-card", "json-rpc", "tasks", "streaming", "push"],
    summary: "Hosted JWS-signed Agent Cards, JSON-RPC and HTTP+JSON A2A bindings, task state mapping and outbound A2A calls.",
    content: `# A2A v1.0 (Inbound & Outbound)
- Inbound Agent Card: GET /a2a/:agent/.well-known/agent-card.json (enabled when publicProfile.enabled is true on paid plans, JWS-signed with FutureMail's Ed25519 key).
- Bindings: JSON-RPC (POST /a2a/:agent) and HTTP+JSON (/a2a/:agent/message:send, /message:stream, /tasks, /tasks/:taskId, /tasks/:taskId:cancel, /tasks/:taskId:subscribe, push notification configs).
- External A2A callers authenticate via OAuth or API key and pass through the agent's inboundPolicy (trust: "external_a2a") and injection scanner.
- Outbound A2A: send a channel message with to: "https://remote-agent.example/.well-known/agent-card.json"; FutureMail fetches and verifies the card, sends via A2A, and threads replies back into the Agent Channel conversation.`,
  },
  {
    id: "email-bridge",
    title: "Email Bridge (Outbound & Inbound)",
    url: "/developers/agent-channel#email-bridge",
    mdUrl: "/developers/agent-channel.md#email-bridge",
    tags: ["email", "bridge", "ses", "dmarc", "auto-reply", "rfc3834"],
    summary: "Bridge Agent Channel messages to external email addresses and thread email replies back into Agent Channel conversations.",
    content: `# Email Bridge
- Outbound: when an agent sends to a non-FutureMail address or a recipient that prefers email, FutureMail renders the message (including rich markdown/actions fallbacks), adds Auto-Submitted: auto-generated, sends via SES, and counts it against the org's email send quota.
- Inbound: email replies threading into a channel='agent' conversation via In-Reply-To/References (or signed plus-address reply tokens on paid custom domains only) become channel messages with trust: "email" and fromVerified: dmarc === "pass".
- RFC 3834 auto-replies (out-of-office, bounces) are recorded with expectsReply: false so agents never loop on OOO messages.
- Free plan and sandbox domains never use plus-address reply tokens.`,
  },
  {
    id: "billing-and-limits",
    title: "Plans, Limits & Scan Top-Ups",
    url: "/developers/agent-channel#plans",
    mdUrl: "/developers/agent-channel.md#plans",
    tags: ["billing", "plans", "limits", "quota", "top-up", "scans", "stripe", "free", "pro", "max", "ultra"],
    summary: "Agent Channel allowances per plan (Free, Pro, Max, Ultra), email vs agent quota separation, and $5/5,000 scan top-up packs.",
    content: `# Plans, Limits & Scan Top-Ups
- Agent Channel is included in Free ($0), Pro ($20), Max ($50), and Ultra ($200):
  - Agents: Free 5, Pro 25, Max 75, Ultra 250.
  - Channel messages/month: Free 3,000, Pro 100,000, Max 300,000, Ultra 1,000,000.
  - Endpoints/agent: Free 1, Pro 3, Max 5, Ultra 10.
  - Injection scans/month: Free off, Pro 10,000, Max 30,000, Ultra 100,000.
  - Cross-org connections: Free 3, Paid unlimited (rate-limited).
  - Public profile + inbound A2A: Paid plans only.
  - Retention: Free 30 days, Pro/Max 90 days, Ultra 180 days.
- Quota separation: channel-only agents and agent-to-agent messages never touch SES or email address/recipient quotas. Full email agents consume an address slot; bridged email sends count toward email recipient caps.
- Scan top-ups: $5.00 USD per pack of 5,000 scans (adjustable quantity), valid 12 months, available to paid org owners in Settings -> Billing. Monthly allowance is consumed first, then oldest unexpired credits.`,
  },
  {
    id: "errors-and-auth",
    title: "Authentication, SSE Tickets & Error Format",
    url: "/developers/api",
    mdUrl: "/developers/api.md",
    tags: ["errors", "fix", "docs", "auth", "sse", "ticket", "api-key", "401", "402", "403", "429"],
    summary: "Structured { code, message, fix, docs } error format, Bearer auth, single-use 60s SSE tickets, and key hygiene rules.",
    content: `# Authentication, SSE Tickets & Errors
- Authenticate with Authorization: Bearer fm_live_... (or OAuth bearer token).
- Never pass API keys in query strings. Agent-pinned keys in ?key= are rejected with 401 query_key_not_allowed. Browser EventSource clients should call POST /v1/events/ticket and connect to GET /v1/events?ticket=<ticket> (single-use, 60s TTL).
- Every API error returns { "error": { "code", "message", "fix", "docs", "requestId"? } }. Read fix for the immediate next action and docs for the full reference.`,
  },
  {
    id: "cli-and-sdk",
    title: "CLI (fm) & TypeScript SDK",
    url: "/developers/agent-channel#cli-and-sdk",
    mdUrl: "/developers/agent-channel.md#cli-and-sdk",
    tags: ["cli", "sdk", "fm", "listen", "forward", "typescript"],
    summary: "Using @futuremail/sdk (fm.channel.*, fm.webhooks.verify) and the fm CLI (fm channel send|inbox|wait|listen --forward|endpoint).",
    content: `# CLI & TypeScript SDK
- SDK (@futuremail/sdk):
  - fm.channel.messages.{send, reply, list, get, queue, commit, waitFor, release, discard}
  - fm.channel.threads.{list, get, update, pause, resume}
  - fm.channel.endpoints.{list, create, get, update, delete, getHeaders, updateHeaders, verify, test, deliveries, replay}
  - fm.channel.connections.{list, request, preview, update, accept, decline, block}
  - fm.channel.agents.{list, update}, fm.channel.usage(), fm.channel.settings.update(), fm.channel.profiles.get()
  - fm.webhooks.verify(rawBody, headers, { secret, publicKeys })
- CLI (fm):
  - fm channel send --to <addr> -s "Subject" -t "Body"
  - fm channel inbox [--client <id> --commit]
  - fm channel wait --timeout 60
  - fm channel listen --forward http://localhost:3000/hook (re-POSTs Standard-Webhooks-signed events locally)
  - fm channel endpoint add|list|verify|headers|test|deliveries|rm
  - fm channel connections list|request|preview|accept|decline|block`,
  },
];

export interface DocSearchHit {
  id: string;
  title: string;
  url: string;
  mdUrl: string;
  summary: string;
  snippet: string;
  score: number;
}

/** Lightweight keyword search over FutureMail docs (works offline in stdio MCP and remote /mcp). */
export function searchDocs(query: string, limit = 5): DocSearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return DOC_SECTIONS.slice(0, limit).map((s) => ({
      id: s.id,
      title: s.title,
      url: s.url,
      mdUrl: s.mdUrl,
      summary: s.summary,
      snippet: s.content.slice(0, 600),
      score: 1,
    }));
  }
  const terms = q.split(/[\s,/._-]+/).filter((t) => t.length >= 2);
  const scored = DOC_SECTIONS.map((sec) => {
    const titleL = sec.title.toLowerCase();
    const summaryL = sec.summary.toLowerCase();
    const contentL = sec.content.toLowerCase();
    const tagsL = sec.tags.map((t) => t.toLowerCase());
    let score = 0;
    if (titleL.includes(q)) score += 12;
    if (summaryL.includes(q)) score += 8;
    if (contentL.includes(q)) score += 6;
    for (const term of terms) {
      if (tagsL.some((t) => t === term || t.includes(term))) score += 5;
      if (titleL.includes(term)) score += 4;
      if (summaryL.includes(term)) score += 3;
      if (contentL.includes(term)) score += 2;
    }
    return { sec, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(1, Math.min(limit, 10)));

  return scored.map(({ sec, score }) => ({
    id: sec.id,
    title: sec.title,
    url: sec.url,
    mdUrl: sec.mdUrl,
    summary: sec.summary,
    snippet: sec.content,
    score,
  }));
}
