/**
 * Website lead → Chatwoot.
 *
 * The only server-side code on this site. It creates (or updates) a Chatwoot
 * contact and opens a conversation in the "Website Leads" inbox — an API channel
 * with no delivery channel, so nothing is ever sent to the customer from here.
 * That is deliberate: cold outbound from the business line is what earned the
 * 463 block. An agent reads the lead and chooses to reach out.
 *
 * Every Chatwoot call is awaited. A function is frozen the moment it returns, so
 * the fire-and-forget pattern the retired Express server used would silently
 * drop writes here.
 */

interface Attribution {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  referrer?: string;
  landing_path?: string;
}

interface LeadBody {
  name?: string;
  email?: string;
  phone?: string;
  plan?: string;
  address?: string;
  gpsLat?: string | null;
  gpsLong?: string | null;
  _gotcha?: string;
  attribution?: Attribution;
  turnstileToken?: string;
  turnstileError?: string;
}

/**
 * Cloudflare Turnstile, the "are you human" check (2026-12-03, operator "go ahead").
 * Widget "phsweb.ng contact form" (sitekey 0x4AAAAAAGekHgxv7U0yLKJ4, account
 * Conwuemelie@gmail.com's); the secret is the Netlify env var TURNSTILE_SECRET.
 * Off switch: delete that env var (the check is skipped when it is unset).
 * A lead without a valid pass is refused with `challenge: true`, and the form offers
 * WhatsApp with the details prefilled, so a real person is never lost (the /awka lesson).
 * Cloudflare unreachable -> let the lead in and log it: the junk filter and the
 * per-IP limit still stand.
 */
const GRACE_UNTIL = Date.parse("2026-12-03T21:00:00+01:00"); // pages loaded before the deploy have no widget

async function humanCheck(token: string | undefined, clientErr: string | undefined, ip: string): Promise<string | null> {
  const secret = process.env.TURNSTILE_SECRET;
  if (!secret) return null;
  if (!token) {
    if (Date.now() < GRACE_UNTIL && !clientErr) return null;
    return `no token (client: ${clientErr || "none"})`;
  }
  try {
    const form = new URLSearchParams({ secret, response: token.slice(0, 2048) });
    if (ip && ip !== "unknown") form.set("remoteip", ip);
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
    const v = (await r.json()) as { success?: boolean; "error-codes"?: string[]; hostname?: string };
    return v.success ? null : `refused: ${(v["error-codes"] ?? []).join(",") || "unknown"}`;
  } catch (e) {
    console.error("[lead] siteverify unreachable, letting the lead in:", String(e).slice(0, 200));
    return null;
  }
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

/**
 * Nigerian numbers to E.164, which is what Chatwoot expects.
 * 08031234567 / 8031234567 / +2348031234567 / 234 803 123 4567 all land on
 * +2348031234567. Anything already carrying a different country code is left
 * alone rather than mangled.
 */
function normalisePhone(raw?: string): string | undefined {
  if (!raw) return undefined;
  const digits = raw.replace(/[^0-9]/g, "");
  if (!digits) return undefined;
  if (digits.startsWith("234")) return `+${digits}`;
  if (digits.startsWith("0")) return `+234${digits.slice(1)}`;
  if (digits.length === 10) return `+234${digits}`;
  return raw.startsWith("+") ? raw : `+${digits}`;
}

function env(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`missing env var ${name}`);
  return v;
}

async function chatwoot<T>(path: string, init?: RequestInit): Promise<T> {
  const base = env("CHATWOOT_BASE_URL").replace(/\/$/, "");
  const res = await fetch(`${base}/api/v1/accounts/${env("CHATWOOT_ACCOUNT_ID")}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      api_access_token: env("CHATWOOT_API_TOKEN"),
      // Cloudflare sits in front of chat.sabiwifi.com. Bot Fight Mode has
      // 1010-blocked non-browser agents on this host before, so present as one.
      "User-Agent": "Mozilla/5.0 (compatible; PHSWEB-website/1.0)",
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    throw new Error(`chatwoot ${init?.method ?? "GET"} ${path} → ${res.status} ${await res.text()}`);
  }
  return (await res.json()) as T;
}

/**
 * Junk filter (2026-12-03). An automated scanner posted ~75 fake leads in 15
 * minutes ("i55-p4", a@b.c, example.com, <script>, ' OR 1=1--, ${7*7}, 255-char
 * names, +2348000000000). Obvious junk is answered like a real submission (as
 * the honeypot is) and logged, so the tool learns nothing; a real person who
 * mistypes a phone number gets told how to fix it.
 */
const RESERVED_DOMAIN = /(^|\.)(example|test|invalid|localhost|mailinator|yopmail)(\.|$)/i;
const EMAIL_OK = /^[^\s@<>()[\]\\,;:"]{1,64}@([a-z0-9-]{2,63}\.)+[a-z]{2,24}$/i;

function junkReason(name: string, email: string, rawPhone: string | undefined, body: LeadBody): string | null {
  if (name.length > 80) return "name too long";
  if (/[<>{}$`\\]|--|\bOR\s+1=1\b/i.test(name)) return "code in name";
  if (/^i\d+-/i.test(name)) return "test-tool name";
  for (const v of [body.plan, body.address]) {
    if (v && (String(v).length > 500 || /<\s*script|\$\{|\bOR\s+1=1\b/i.test(String(v)))) return "code in a field";
  }
  if (email) {
    if (email.length > 100 || !EMAIL_OK.test(email)) return "bad email";
    if (RESERVED_DOMAIN.test(email.split("@")[1])) return "test email domain";
  }
  if (rawPhone) {
    const d = rawPhone.replace(/[^0-9]/g, "");
    if (/(\d)\1{6,}/.test(d)) return "repeated-digit phone";
  }
  return null;
}

/** +234 then a real Nigerian mobile (70x, 80x, 81x, 90x, 91x...): 13 characters. */
const NG_MOBILE = /^\+234[789][01]\d{8}$/;

type Ctx = { ip?: string };

export default async (req: Request, context?: Ctx): Promise<Response> => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let body: LeadBody;
  try {
    body = (await req.json()) as LeadBody;
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  // Honeypot. Answer exactly as we would a real submission — never tell a bot
  // it was caught, or the next version of it simply stops filling the field.
  if (body._gotcha) return json({ ok: true });

  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim().toLowerCase();
  const phone = normalisePhone(body.phone);

  if (!name || (!email && !phone)) {
    return json({ error: "Name and either an email or phone number are required" }, 400);
  }

  const ip = context?.ip || req.headers.get("x-nf-client-connection-ip") || "unknown";
  const ua = (req.headers.get("user-agent") || "").slice(0, 160);
  const junk = junkReason(name, email, body.phone, body);
  if (junk) {
    console.warn("[lead] junk dropped:", JSON.stringify({ junk, ip, ua, name: name.slice(0, 80), email: email.slice(0, 80) }));
    return json({ ok: true });
  }
  if (phone && !NG_MOBILE.test(phone)) {
    return json({ error: "Please enter a Nigerian mobile number, for example 08031234567" }, 400);
  }
  const notHuman = await humanCheck(body.turnstileToken, body.turnstileError, ip);
  if (notHuman) {
    console.warn("[lead] challenge:", JSON.stringify({ notHuman, ip, ua, name: name.slice(0, 80) }));
    return json({ error: "We could not confirm you are human. Please send your details on WhatsApp instead.", challenge: true }, 403);
  }
  console.log("[lead] accepted:", JSON.stringify({ ip, ua, human: body.turnstileToken ? "checked" : "grace" }));

  const attribution = body.attribution ?? {};
  const customAttributes: Record<string, string> = {};
  const put = (k: string, v?: string | null) => {
    if (v) customAttributes[k] = String(v).slice(0, 500);
  };
  put("plan_requested", body.plan);
  put("install_address", body.address);
  put("gps_lat", body.gpsLat);
  put("gps_long", body.gpsLong);
  put("utm_source", attribution.utm_source);
  put("utm_medium", attribution.utm_medium);
  put("utm_campaign", attribution.utm_campaign);
  put("referrer", attribution.referrer);
  put("landing_path", attribution.landing_path);
  put("lead_ip", ip);

  try {
    const inboxId = Number(env("CHATWOOT_LEADS_INBOX_ID"));

    // Find an existing contact before creating one, so a repeat submission
    // enriches the record instead of splitting the history across duplicates.
    //
    // Search email AND phone, not one or the other. Importing the old CRM's
    // backlog surfaced four people who were already Chatwoot contacts by phone
    // under a different email — searching email alone missed them, and the
    // create then failed with "Phone number has already been taken".
    type CwContact = { id: number; custom_attributes?: Record<string, string> };
    // Chatwoot's search matches PARTS of a name, email or phone, so its first hit can
    // be someone else: on 2026-12-03 a scanner's "+23480000000" landed on, and
    // overwrote, an existing contact. Reuse a contact only on an EXACT email or phone.
    type CwHit = CwContact & { email?: string | null; phone_number?: string | null };
    const search = async (q: string | undefined, exact: (c: CwHit) => boolean): Promise<CwContact | undefined> => {
      if (!q) return undefined;
      const r = await chatwoot<{ payload?: CwHit[] }>(
        `/contacts/search?q=${encodeURIComponent(q)}`
      );
      return r.payload?.find(exact);
    };
    const existing =
      (await search(email, (c) => (c.email ?? "").toLowerCase() === email)) ??
      (await search(phone, (c) => (c.phone_number ?? "") === phone));
    let contactId = existing?.id;

    if (existing) {
      // A contact PUT replaces the whole custom_attributes hash, so merge over
      // what is already there. These records are shared with care — clobbering
      // them would quietly destroy another team's data.
      await chatwoot(`/contacts/${existing.id}`, {
        method: "PUT",
        body: JSON.stringify({
          name,
          ...(email && { email }),
          ...(phone && { phone_number: phone }),
          custom_attributes: { ...(existing.custom_attributes ?? {}), ...customAttributes },
        }),
      });
    } else {
      const created = await chatwoot<{ payload?: { contact?: { id: number }; id?: number } }>(
        "/contacts",
        {
          method: "POST",
          body: JSON.stringify({
            inbox_id: inboxId,
            name,
            ...(email && { email }),
            ...(phone && { phone_number: phone }),
            custom_attributes: customAttributes,
          }),
        }
      );
      contactId = created.payload?.contact?.id ?? created.payload?.id;
    }

    if (!contactId) throw new Error("chatwoot did not return a contact id");

    const lines = [
      "🌐 *New website lead*",
      "",
      `Name: ${name}`,
      email ? `Email: ${email}` : null,
      phone ? `Phone: ${phone}` : null,
      body.plan ? `Plan wanted: ${body.plan}` : null,
      body.address ? `Address: ${body.address}` : null,
      body.gpsLat && body.gpsLong
        ? `GPS: ${body.gpsLat}, ${body.gpsLong}  → https://maps.google.com/?q=${body.gpsLat},${body.gpsLong}`
        : "GPS: not shared",
      "",
      `Source: ${
        attribution.utm_source
          ? `${attribution.utm_source}${attribution.utm_medium ? `/${attribution.utm_medium}` : ""}${
              attribution.utm_campaign ? ` (${attribution.utm_campaign})` : ""
            }`
          : attribution.referrer
            ? `referred by ${attribution.referrer}`
            : "direct"
      }`,
      attribution.landing_path ? `Landed on: ${attribution.landing_path}` : null,
      // filter(Boolean) would eat the "" separators along with the nulls,
      // collapsing the card into one dense block.
    ].filter((line) => line !== null);

    const conversation = await chatwoot<{ id: number }>("/conversations", {
      method: "POST",
      body: JSON.stringify({
        inbox_id: inboxId,
        contact_id: contactId,
        source_id: email || phone,
        status: "open",
      }),
    });

    await chatwoot(`/conversations/${conversation.id}/messages`, {
      method: "POST",
      body: JSON.stringify({ content: lines.join("\n"), message_type: "incoming" }),
    });

    return json({ ok: true });
  } catch (err) {
    // Chatwoot is the only store — if it is unreachable the lead exists nowhere
    // else, so put the whole payload in the function log where it can be
    // recovered by hand. The visitor is told to use WhatsApp instead.
    console.error("[lead] failed to reach Chatwoot:", err);
    console.error("[lead] unsaved payload:", JSON.stringify({ name, email, phone, ...customAttributes }));
    return json({ error: "Could not submit right now. Please message us on WhatsApp." }, 502);
  }
};

// Netlify's own per-IP limit (2026-12-03): 3 leads per 3 minutes per address,
// the 4th gets a 429 before this code runs. Loose on purpose: Nigerian mobile
// CGNAT puts many people behind one address (the /awka lesson, 10-04).
export const config = {
  path: "/api/lead",
  rateLimit: { windowLimit: 3, windowSize: 180, aggregateBy: ["ip", "domain"] },
};
