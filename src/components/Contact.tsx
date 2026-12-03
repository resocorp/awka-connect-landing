import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MessageCircle, Phone, MapPin, Mail, Navigation } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { PLANS, UPFRONT_MONTHS, naira } from "@/data/plans";
import { waLink, getAttribution, WHATSAPP_NUMBER } from "@/lib/attribution";

/*
 * Cloudflare Turnstile, the "are you human" check (2026-12-03). Built the way the
 * sabiwifi.com/awka fix taught (10-04): explicit render as soon as the script loads,
 * submit WAITS for the pass (up to 8 s), and when there is none the form says why
 * (turnstileError) and offers WhatsApp with the details prefilled. Mostly invisible:
 * a box appears only when Cloudflare wants a tick.
 */
const TURNSTILE_SITEKEY = "0x4AAAAAAGekHgxv7U0yLKJ4";
const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id?: string) => void;
};
const tsApi = (): TurnstileApi | undefined => (window as unknown as { turnstile?: TurnstileApi }).turnstile;

const ContactRows = ({ plan }: { plan: string }) => (
  <>
    <li className="flex items-start gap-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-secondary shadow-sm">
        <Phone className="h-5 w-5" />
      </span>
      <div>
        <p className="font-semibold">Call us</p>
        <a href="tel:09111011000" className="text-secondary underline underline-offset-4">0911 101 1000</a>
      </div>
    </li>
    <li className="flex items-start gap-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-secondary shadow-sm">
        <MessageCircle className="h-5 w-5" />
      </span>
      <div>
        <p className="font-semibold">WhatsApp</p>
        <a href={waLink("contact", plan)} target="_blank" rel="noopener noreferrer" className="text-secondary underline underline-offset-4">
          0911 101 1000
        </a>
      </div>
    </li>
    <li className="flex items-start gap-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-secondary shadow-sm">
        <Mail className="h-5 w-5" />
      </span>
      <div>
        <p className="font-semibold">Email</p>
        <a href="mailto:hello@phsweb.ng" className="text-secondary underline underline-offset-4">hello@phsweb.ng</a>
      </div>
    </li>
    <li className="flex items-start gap-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-secondary shadow-sm">
        <MapPin className="h-5 w-5" />
      </span>
      <div>
        <p className="font-semibold">Office</p>
        <p className="text-muted-foreground">2nd floor, Grace And Faith House, Onitsha-Enugu Expressway, Awka 420212, Anambra</p>
      </div>
    </li>
  </>
);

const Contact = () => {
  const { toast } = useToast();
  const [form, setForm] = useState({ 
    name: "", 
    email: "", 
    phone: "", 
    plan: PLANS[0].name,
    address: "",
    gpsLat: "",
    gpsLong: "",
    _gotcha: ""
  });
  const [gpsLoading, setGpsLoading] = useState(false);
  const [challenged, setChallenged] = useState(false);
  const [sending, setSending] = useState(false);
  const tsBox = useRef<HTMLDivElement>(null);
  const tsId = useRef<string | undefined>();
  const tsToken = useRef("");
  const tsErr = useRef("");

  useEffect(() => {
    let cancelled = false;
    const render = () => {
      const api = tsApi();
      if (cancelled || !api || !tsBox.current || tsId.current) return;
      try {
        tsId.current = api.render(tsBox.current, {
          sitekey: TURNSTILE_SITEKEY,
          appearance: "interaction-only",
          retry: "auto",
          "refresh-expired": "auto",
          callback: (t: string) => { tsToken.current = t; tsErr.current = ""; },
          "expired-callback": () => { tsToken.current = ""; },
          "error-callback": (code: string) => { tsToken.current = ""; tsErr.current = String(code || "error"); },
        });
      } catch (e) {
        tsErr.current = "not-rendered";
      }
    };
    if (tsApi()) render();
    else {
      let s = document.querySelector<HTMLScriptElement>(`script[src="${TURNSTILE_SRC}"]`);
      if (!s) {
        s = document.createElement("script");
        s.src = TURNSTILE_SRC;
        s.async = true;
        s.onerror = () => { tsErr.current = "script-not-loaded"; };
        document.head.appendChild(s);
      }
      s.addEventListener("load", render);
    }
    return () => { cancelled = true; };
  }, []);

  const waitForPass = async (ms: number) => {
    const end = Date.now() + ms;
    while (!tsToken.current && !tsErr.current && Date.now() < end) {
      await new Promise((r) => setTimeout(r, 200));
    }
    return tsToken.current;
  };

  const resetPass = () => {
    tsToken.current = "";
    try { tsApi()?.reset(tsId.current); } catch { /* widget gone */ }
  };

  const whatsappWithDetails = () => {
    const text = [
      "Hi PHSWEB, I'd like to sign up.",
      `Name: ${form.name}`,
      form.phone ? `Phone: ${form.phone}` : "",
      form.email ? `Email: ${form.email}` : "",
      `Plan: ${form.plan}`,
      form.address ? `Address: ${form.address}` : "",
    ].filter(Boolean).join("\n");
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (sending) return;
    setSending(true);
    setChallenged(false);

    try {
      const pass = await waitForPass(8000);
      const passErr = pass ? undefined : (tsErr.current || (tsApi() ? "no-token-after-wait" : "script-not-loaded"));
      const response = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          plan: form.plan,
          address: form.address,
          gpsLat: form.gpsLat || null,
          gpsLong: form.gpsLong || null,
          _gotcha: form._gotcha,
          attribution: getAttribution(),
          turnstileToken: pass || undefined,
          turnstileError: passErr
        })
      });

      if (response.status === 429) {
        throw new Error("Too many requests from your network. Please wait a few minutes, or message us on WhatsApp.");
      }
      const data = await response.json().catch(() => ({}));
      resetPass(); // a pass works once
      if (response.status === 403 && data.challenge) {
        setChallenged(true);
        throw new Error(data.error);
      }

      if (response.ok) {
        toast({
          title: "Request received!",
          description: "We'll reach out to you shortly. Thank you!",
        });
        setForm({ name: "", email: "", phone: "", plan: PLANS[0].name, address: "", gpsLat: "", gpsLong: "", _gotcha: "" });
      } else {
        throw new Error(data.error || 'Failed to submit');
      }
    } catch (error) {
      const msg = error instanceof Error && error.message && error.message !== 'Failed to submit' && !/fetch|JSON/i.test(error.message)
        ? error.message
        : "Something went wrong. Please try again or contact us directly.";
      toast({
        title: "Error",
        description: msg,
        variant: "destructive"
      });
    } finally {
      setSending(false);
    }
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: "Geolocation not supported",
        description: "Your browser doesn't support location services.",
        variant: "destructive"
      });
      return;
    }

    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm({
          ...form,
          gpsLat: position.coords.latitude.toString(),
          gpsLong: position.coords.longitude.toString()
        });
        toast({
          title: "Location captured!",
          description: `Lat: ${position.coords.latitude.toFixed(6)}, Long: ${position.coords.longitude.toFixed(6)}`
        });
        setGpsLoading(false);
      },
      (error) => {
        toast({
          title: "Location access denied",
          description: "Please enable location access in your browser settings.",
          variant: "destructive"
        });
        setGpsLoading(false);
      }
    );
  };

  return (
    <section id="contact" className="bg-muted px-4 py-16 md:px-8 md:py-24">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-secondary">Sign up</p>
          <h2 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl">Get connected</h2>
          <p className="mb-8 text-lg text-muted-foreground">
            Send your details and our team will call you to confirm your address and book your installation.
            Signing up is free.
          </p>

          {/* Contact details: below the form on phones, beside it on desktop */}
          <ul className="hidden space-y-5 lg:block">
            <ContactRows plan={form.plan} />
          </ul>
        </div>

        {/* Form — show first on mobile, right on desktop */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8"
        >
          <div className="mb-6 space-y-4">
            <div>
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                placeholder="Your full name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone number (WhatsApp if you have it)</Label>
              <Input
                id="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="0803 123 4567"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="plan">Plan</Label>
              <select
                id="plan"
                value={form.plan}
                onChange={(e) => setForm({ ...form, plan: e.target.value })}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {PLANS.map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.name}{p.monthlyNaira ? ` — ₦${p.monthlyNaira.toLocaleString()}/mo` : ""}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="address">Installation address</Label>
              <Input
                id="address"
                placeholder="Street, area and a landmark"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="gps">Your location (optional, helps our technicians find you)</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={handleGetLocation}
                  disabled={gpsLoading}
                >
                  <Navigation className="h-4 w-4" />
                  {gpsLoading ? "Getting location..." : form.gpsLat ? "Location shared" : "Share my location"}
                </Button>
              </div>
              {form.gpsLat && form.gpsLong && (
                <p className="mt-1 text-xs text-muted-foreground">
                  Lat: {parseFloat(form.gpsLat).toFixed(6)}, Long: {parseFloat(form.gpsLong).toFixed(6)}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="email">Email (optional)</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>
          {/* Honeypot — hidden from humans, bots fill it in */}
          <input
            type="text"
            name="_gotcha"
            value={form._gotcha}
            onChange={(e) => setForm({ ...form, _gotcha: e.target.value })}
            style={{ display: 'none' }}
            tabIndex={-1}
            autoComplete="off"
          />

          {/* Turnstile: invisible unless Cloudflare wants a tick */}
          <div ref={tsBox} className="mb-3 flex justify-center" />

          {challenged && (
            <div className="mb-3 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
              <p className="mb-2">We could not confirm you are human on this browser. Send your details on WhatsApp and we will set you up.</p>
              <a
                href={whatsappWithDetails()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-green-600 px-3 py-2 font-medium text-white"
              >
                <MessageCircle className="h-4 w-4" /> Send on WhatsApp
              </a>
            </div>
          )}

          <Button type="submit" className="h-12 w-full text-base font-semibold" size="lg" disabled={sending}>
            {sending ? "Sending..." : "Sign up free"}
          </Button>
          <div className="mt-3 text-center text-sm text-muted-foreground">
            {(() => {
              const m = PLANS.find((p) => p.name === form.plan)?.monthlyNaira;
              return m ? (
                <p className="font-medium">
                  No installation fee. Pay for your first {UPFRONT_MONTHS} months (
                  <span className="font-bold text-foreground">{naira(m * UPFRONT_MONTHS)}</span>
                  ) and we install. After that, {naira(m)} a month.
                </p>
              ) : (
                <p className="font-medium">No installation fee. We will confirm the price with you before we install.</p>
              );
            })()}
          </div>
        </form>

        <ul className="space-y-5 lg:hidden">
          <ContactRows plan={form.plan} />
        </ul>
      </div>
    </section>
  );
};

export default Contact;
