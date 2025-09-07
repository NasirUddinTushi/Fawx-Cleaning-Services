import React, { useEffect, useMemo, useState } from "react";
import { ChevronRight, Phone, Mail, Calendar, Sparkles, ShieldCheck, Star, MapPin, Clock, CheckCircle2, Loader2, MessageCircle, Users, ThumbsUp, Smile, Building2 } from "lucide-react";

// ======== CONFIG ========
// Place logo files into Vite `public/` folder. We'll try these in order.
const LOGO_CANDIDATES = [
  "/fawz-client-logo.png",
  "/fawz-logo.png",
  "/fawz-logo.jpg",
  "/fawz-logo.jpeg",
  "/fawz.png",
  "/WhatsApp%20Image%202025-08-31%20at%207.29.06%20PM%20(1).jpeg"
]; // files should live in Vite `public/`

// Feature toggle: show lead form in hero (like your reference screenshot)
const SHOW_HERO_FORM = true;

// Base API URL for DRF backend (e.g., http://localhost:8000 or https://api.yourdomain.com)
const API_BASE = import.meta?.env?.VITE_API_BASE || ""; // keep empty for demo; set VITE_API_BASE in env later

// WhatsApp config (Australia)
const WHATSAPP_NUM_E164 = "61404999657"; // +61 404 999 657
const WA_TEXT = encodeURIComponent("Hi Fawz, I'd like a cleaning quote.");
const WA_LINK = `https://wa.me/${WHATSAPP_NUM_E164}?text=${WA_TEXT}`;

// Endpoints you will implement in DRF later
const ENDPOINTS = {
  services: `${API_BASE}/api/services/`,
  reviews: `${API_BASE}/api/reviews/`,
  lead: `${API_BASE}/api/leads/`,
  quote: `${API_BASE}/api/quotes/`,
};

// ======== HELPER: Safe image with fallback and onerror ========
function SafeImg({ sources, alt, className }: { sources: string[]; alt: string; className?: string }) {
  const [idx, setIdx] = useState(0);
  const src = sources[idx];
  if (idx === -1 || !src) {
    return <div className={className} aria-label={alt} />;
    }
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setIdx((i) => (i + 1 < sources.length ? i + 1 : -1))}
    />
  );
}

// Lightweight data-URI placeholder so images ALWAYS show something
function svgPlaceholder(text: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='1600' height='900'>\n  <defs>\n    <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>\n      <stop offset='0%' stop-color='#e0f2fe'/>\n      <stop offset='100%' stop-color='#f1f5f9'/>\n    </linearGradient>\n  </defs>\n  <rect width='100%' height='100%' fill='url(#g)'/>\n  <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='#64748b' font-family='Arial, Helvetica, sans-serif' font-size='36'>${text}</text>\n</svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

// ======== HELPER: useFetch ========
function useFetch(url: string | undefined, fallback: any[] = []) {
  const [data, setData] = useState<any[]>(fallback);
  const [loading, setLoading] = useState<boolean>(!!url);
  useEffect(() => {
    let active = true;
    async function run() {
      if (!url) return;
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error("Network error");
        const json = await res.json();
        if (active) setData(json);
      } catch (_) {
        // keep fallback
      } finally {
        if (active) setLoading(false);
      }
    }
    run();
    return () => {
      active = false;
    };
  }, [url]);
  return { data, loading } as const;
}

// ======== DEMO FALLBACK DATA ========
const demoServices = [
  { id: 1, name: "End of Lease / Bond Cleaning", slug: "bond-cleaning", short_description: "Detailed vacate cleans that pass property manager inspections.", icon: Sparkles },
  { id: 2, name: "Office & Commercial Cleaning", slug: "office-cleaning", short_description: "Scheduled cleans for offices, retail and strata.", icon: ShieldCheck },
  { id: 3, name: "Carpet & Upholstery", slug: "carpet-cleaning", short_description: "Hot water extraction and stain treatment.", icon: CheckCircle2 },
  { id: 4, name: "Windows & High Dusting", slug: "window-cleaning", short_description: "Crystal clear glass, frames and tracks.", icon: Sparkles },
  { id: 5, name: "Oven & BBQ Cleaning", slug: "oven-bbq", short_description: "Degrease, racks, trays and door glass.", icon: Sparkles },
  { id: 6, name: "After Builders Clean", slug: "after-builders", short_description: "Dust removal, detailing and handover ready.", icon: ShieldCheck },
  { id: 7, name: "Pressure / Outdoor Cleaning", slug: "pressure-cleaning", short_description: "Driveways, patios and outdoor areas.", icon: CheckCircle2 },
];

const demoReviews = [
  { id: 1, name: "Sophie R.", rating: 5, comment: "Bond returned in full - amazing attention to detail!", source: "Google" },
  { id: 2, name: "Mark T.", rating: 5, comment: "On time, professional and great value.", source: "Facebook" },
  { id: 3, name: "Priya D.", rating: 4, comment: "Office looks brand new every week.", source: "Google" },
  { id: 4, name: "James K.", rating: 5, comment: "They squeezed us in same week and did an excellent bond clean.", source: "Google" },
  { id: 5, name: "Elena V.", rating: 5, comment: "Friendly team - carpets came up great.", source: "Word of mouth" },
];

const SERVICE_IMAGES: Record<string, string[]> = {
  "bond-cleaning": [
    "/svc-bond.jpg",
    "https://images.unsplash.com/photo-1585421514738-01798e348b17?q=80&w=1600&auto=format&fit=crop"
  ],
  "office-cleaning": [
    "/svc-office.jpg",
    "https://images.unsplash.com/photo-1524758631624-e2822e304c36?q=80&w=1600&auto=format&fit=crop"
  ],
  "carpet-cleaning": [
    "/svc-carpet.jpg",
    "https://images.unsplash.com/photo-1581579188871-45ea61f2a0c8?q=80&w=1600&auto=format&fit=crop"
  ],
  "window-cleaning": [
    "/svc-window.jpg",
    "https://images.unsplash.com/photo-1487014679447-9f8336841d58?q=80&w=1600&auto=format&fit=crop"
  ],
  "oven-bbq": [
    "/svc-oven.jpg",
    "https://images.unsplash.com/photo-1601315484372-3888b00251b9?q=80&w=1600&auto=format&fit=crop"
  ],
  "after-builders": [
    "/svc-after-builders.jpg",
    "https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1600&auto=format&fit=crop"
  ],
  "pressure-cleaning": [
    "/svc-pressure.jpg",
    "https://images.unsplash.com/photo-1614594850473-3bd7b3dfcc5a?q=80&w=1600&auto=format&fit=crop"
  ],
  "default": [
    "/svc-generic.jpg",
    "https://images.unsplash.com/photo-1581579188871-45ea61f2a0c8?q=80&w=1600&auto=format&fit=crop"
  ]
};

const serviceAreas = ["Darwin CBD", "Palmerston", "Casuarina", "Howard Springs", "Humpty Doo", "Rural Areas by request"];

// ======== Dev sanity checks (run after constants are declared) ========
if (import.meta?.env?.MODE === "development") {
  console.assert(Array.isArray(LOGO_CANDIDATES) && LOGO_CANDIDATES.length > 0, "Logo list should not be empty");
  console.assert(Object.keys(ENDPOINTS).length === 4, "ENDPOINTS shape changed");
  console.assert(Array.isArray(demoReviews) && demoReviews.length >= 3, "Need at least 3 demo reviews for layout");
  console.assert(demoReviews.every(r => typeof r.name === "string" && typeof r.comment === "string" && typeof r.rating !== "undefined"), "Review shape invalid");
}

// ======== Small component: FAQ item ========
function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = React.useState(false);
  return (
    <details open={open} onClick={() => setOpen(!open)} className="group p-5">
      <summary className="flex cursor-pointer items-center justify-between text-slate-900 font-medium">
        {q}
        <ChevronRight className="h-4 w-4 transition-transform group-open:rotate-90" />
      </summary>
      <p className="mt-3 text-slate-600">{a}</p>
    </details>
  );
}

function ReviewStars({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`h-4 w-4 ${i < Math.round(value) ? "text-amber-500 fill-amber-500" : "text-slate-300"}`} />
      ))}
    </div>
  );
}

function ReviewCard({ r }: { r: any }) {
  const initial = (r.name || "?").slice(0, 1).toUpperCase();
  return (
    <div className="group relative rounded-3xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow min-w-[300px] md:min-w-0 snap-start">
      <div className="relative">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center rounded-full bg-sky-50 text-sky-700 border border-sky-100 px-2 py-0.5 text-xs">{r.source || "Verified"}</span>
          <ReviewStars value={r.rating || 5} />
        </div>
        <p className="mt-3 text-slate-700">{r.comment}</p>
        <div className="mt-4 flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center font-semibold">{initial}</div>
          <div className="text-sm text-slate-600">{r.name}</div>
        </div>
      </div>
    </div>
  );
}

function ReviewsRail({ items, loading }: { items: any[]; loading?: boolean }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const scrollBy = (dir: number) => {
    const el = ref.current;
    if (!el) return;
    const w = el.clientWidth;
    el.scrollBy({ left: dir * w, behavior: "smooth" });
  };
  const avg = items.length ? items.reduce((a, b) => a + (b.rating || 5), 0) / items.length : 5;
  return (
    <div>
      <div className="flex items-end justify-between">
        <div className="flex items-baseline gap-3">
          <h2 className="text-2xl sm:text-3xl font-bold">What customers say</h2>
          <span className="text-slate-500 text-sm">Avg {avg.toFixed(1)}/5</span>
        </div>
        {loading && <div className="text-sm text-slate-500 flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin"/> Loading...</div>}
        <div className="hidden md:flex gap-2">
          <button onClick={() => scrollBy(-1)} className="rounded-full border border-slate-300 px-3 py-1 text-sm hover:bg-slate-50" aria-label="Previous">{"<"}</button>
          <button onClick={() => scrollBy(1)} className="rounded-full border border-slate-300 px-3 py-1 text-sm hover:bg-slate-50" aria-label="Next">{" >"}</button>
        </div>
      </div>
      <div ref={ref} className="mt-8 flex gap-6 overflow-x-auto snap-x snap-mandatory pb-2 md:grid md:grid-cols-3 md:overflow-visible md:snap-none">
        {items.map((r) => (
          <ReviewCard key={r.id} r={r} />
        ))}
      </div>
    </div>
  );
}

function useInView<T extends Element>(ref: React.RefObject<T>, threshold = 0.3) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold]);
  return inView;
}

function CountUp({ valueStr, play, duration = 1500 }: { valueStr: string; play?: boolean; duration?: number }) {
  const [val, setVal] = useState(0);
  const target = useMemo(() => {
    const m = valueStr.match(/[0-9]+/);
    return parseInt(m ? m[0] : "0", 10);
  }, [valueStr]);
  const suffix = useMemo(() => valueStr.replace(/[0-9]+/, ""), [valueStr]);
  useEffect(() => {
    if (!play) return;
    let start: number | null = null;
    const step = (t: number) => {
      if (start === null) start = t;
      const p = Math.min(1, (t - start) / duration);
      setVal(Math.floor(target * p));
      if (p < 1) requestAnimationFrame(step);
    };
    const id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [play, duration, target]);
  return <><span className="count-pop">{val}</span>{suffix}</>;
}

function Stat({ icon: Icon, value, label }: { icon: any; value: string; label: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, 0.4);
  return (
    <div ref={ref} className="group flex flex-col items-center gap-2">
      <div className="h-14 w-14 rounded-full bg-sky-700 flex items-center justify-center ring-4 ring-white/10 icon-float group-hover:scale-105 transition-transform">
        <Icon className="h-7 w-7 text-white" />
      </div>
      <div className="text-3xl font-bold drop-shadow-sm"><CountUp valueStr={value} play={inView} /></div>
      <div className="text-sky-100 text-sm">{label}</div>
    </div>
  );
}

export default function CleaningServicesLanding() {
  const { data: services, loading: loadingServices } = useFetch(ENDPOINTS.services, demoServices);
  const { data: reviews, loading: loadingReviews } = useFetch(ENDPOINTS.reviews, demoReviews);

  const [leadLoading, setLeadLoading] = useState(false);
  const [leadDone, setLeadDone] = useState(false);

  const brand = useMemo(
    () => ({
      legalName: "Fawz Pty Ltd",
      displayMain: "Fawz Cleaning",
      displaySub: "IN DARWIN",
      phone: "+61 404 999 657",
      email: "hello@fawz.com.au",
      tagline: "End-of-Lease and Commercial Cleaning | Bond-Back Guarantee",
      palette: {
        primary: "#0ea5e9", // sky-500
        primaryDark: "#0284c7", // sky-600
        accent: "#1d4ed8", // blue-700
      },
    }),
    []
  );

  async function submitLead(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());
    setLeadLoading(true);
    try {
      const res = await fetch(ENDPOINTS.lead, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to submit");
      setLeadDone(true);
      (e.currentTarget as HTMLFormElement).reset();
    } catch (err) {
      alert("Could not submit right now. This is a demo. Configure VITE_API_BASE and endpoints.");
    } finally {
      setLeadLoading(false);
    }
  }

  // Preselect service from URL like #contact?service=bond-cleaning
  useEffect(() => {
    const hash = window.location.hash || "";
    const q = new URLSearchParams(hash.split("?")[1] || "");
    const service = q.get("service");
    if (service) {
      setTimeout(() => {
        const selects = document.querySelectorAll("select[name=service]");
        selects.forEach((el) => {
          const opt = Array.from((el as HTMLSelectElement).options).find(o => (o.value || o.text).toLowerCase() === service.toLowerCase());
          if (opt) (el as HTMLSelectElement).value = opt.value || opt.text;
        });
      }, 100);
    }
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-800 selection:bg-sky-100">
      <style>{`
        @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
        .icon-float{animation:float 6s ease-in-out infinite}
        @keyframes pop{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
        .count-pop{animation:pop 3s ease-in-out infinite}
      `}</style>
      {/* Announcement / WhatsApp bar */}
      <div className="bg-sky-700 text-white text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-10 flex items-center justify-between">
          <span>Got a question? Message us on WhatsApp.</span>
          <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg px-3 py-1 bg-white/10 hover:bg-white/20">
            <MessageCircle className="h-4 w-4"/> WhatsApp +61 404 999 657
          </a>
        </div>
      </div>

      {/* Top Bar */}
      <header className="sticky top-10 z-40 backdrop-blur bg-white/80 border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <SafeImg sources={LOGO_CANDIDATES} alt="Logo" className="h-10 w-10 object-contain" />
            <div className="leading-tight">
              <div className="font-black tracking-wide text-slate-900">{brand.displayMain.toUpperCase()}</div>
              <div className="text-[10px] uppercase text-sky-700 -mt-1 tracking-wider">{brand.displaySub}</div>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm">
            <a href="#services" className="hover:text-sky-700">Services</a>
            <a href="#pricing" className="hover:text-sky-700">Pricing</a>
            <a href="#why" className="hover:text-sky-700">Why Us</a>
            <a href="#areas" className="hover:text-sky-700">Areas</a>
            <a href="#reviews" className="hover:text-sky-700">Reviews</a>
            <a href="#faq" className="hover:text-sky-700">FAQ</a>
            <a href="#contact" className="hover:text-sky-700">Contact</a>
          </nav>
          <div className="hidden md:flex gap-2 items-center">
            <a href={`tel:${brand.phone}`} className="inline-flex items-center gap-2 rounded-full px-4 py-2 border-2 border-sky-600 text-sky-700 hover:bg-sky-50">
              <Phone className="h-4 w-4" /> <span className="font-semibold">{brand.phone}</span>
            </a>
            <a href="#contact" className="inline-flex items-center gap-2 rounded-full px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white shadow-sm">
              Get a Quote
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-50 via-white to-white" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 relative">
          <div className="grid md:grid-cols-2 gap-10 items-start">
            <div>
              <div className="inline-flex items-center gap-3 rounded-full border border-sky-200 bg-white px-3 py-1 text-xs text-sky-700 shadow-sm">
                <ShieldCheck className="h-4 w-4"/> Bond Back Guarantee
              </div>
              <h1 className="mt-3 text-3xl sm:text-5xl font-bold tracking-tight text-slate-900">
                Spotless. Stress-Free. <span className="text-sky-600">Guaranteed.</span>
              </h1>
              <p className="mt-4 text-slate-600 text-lg">
                From bond cleans to offices and carpets, we deliver professional results across Darwin so you can focus on what matters.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <a href="#contact" className="inline-flex items-center gap-2 rounded-2xl px-5 py-3 bg-sky-600 hover:bg-sky-700 text-white shadow">
                  Book a Free Quote <ChevronRight className="h-4 w-4" />
                </a>
                <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-2xl px-5 py-3 border border-sky-600 text-sky-700 hover:bg-sky-50">
                  <MessageCircle className="h-4 w-4"/> WhatsApp Now
                </a>
                <a href="#services" className="inline-flex items-center gap-2 rounded-2xl px-5 py-3 border border-slate-300 text-slate-700 hover:bg-slate-50">
                  Explore Services
                </a>
              </div>
              <div className="mt-6 flex items-center gap-4 text-sm text-slate-500">
                <div className="flex items-center gap-1"><ShieldCheck className="h-4 w-4 text-sky-600"/>Police-checked</div>
                <div className="flex items-center gap-1"><Clock className="h-4 w-4 text-sky-600"/>Flexible scheduling</div>
                <div className="flex items-center gap-1"><Star className="h-4 w-4 text-sky-600"/>4.9/5 avg rating</div>
              </div>
            </div>

            {/* Right column: image or hero form */}
            {SHOW_HERO_FORM ? (
              <div className="relative">
                <div className="rounded-3xl border border-slate-200 bg-white shadow-xl p-6">
                  <h3 className="text-lg font-semibold">Request a Free Quote</h3>
                  <p className="text-sm text-slate-600">Fast responses during business hours.</p>
                  <form onSubmit={submitLead} className="mt-4 grid grid-cols-1 gap-3">
                    <input name="name" required placeholder="Full name" className="rounded-xl border border-slate-300 px-4 py-2"/>
                    <input name="phone" required placeholder="Phone" className="rounded-xl border border-slate-300 px-4 py-2"/>
                    <input name="email" type="email" placeholder="Email" className="rounded-xl border border-slate-300 px-4 py-2"/>
                    <select name="service" className="rounded-xl border border-slate-300 px-4 py-2">
                      <option value="">Select service</option>
                      {services.map((s: any) => <option key={s.id} value={s.slug || s.name}>{s.name}</option>)}
                    </select>
                    <input name="address" placeholder="Address / Suburb" className="rounded-xl border border-slate-300 px-4 py-2"/>
                    <textarea name="notes" placeholder="Notes (bed/bath, carpets, pets)" rows={3} className="rounded-xl border border-slate-300 px-4 py-2"/>
                    <button disabled={leadLoading} className="inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 bg-sky-600 hover:bg-sky-700 text-white shadow">
                      {leadLoading ? (<><Loader2 className="h-4 w-4 animate-spin"/> Sending...</>) : (<>Get My Quote <ChevronRight className="h-4 w-4"/></>)}
                    </button>
                    {leadDone && <p className="text-green-700 text-sm">Thanks! We received your request and will be in touch shortly.</p>}
                  </form>
                  <div className="mt-3 text-xs text-slate-500">Prefer to chat? <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className="text-sky-700 underline">WhatsApp us</a>.</div>
                </div>
              </div>
            ) : (
              <div className="relative">
                <div className="aspect-[4/3] rounded-3xl bg-gradient-to-br from-sky-100 to-white shadow-inner border border-sky-100 flex items-center justify-center overflow-hidden">
                  <SafeImg
                    sources={["/hero.jpg", "https://images.unsplash.com/photo-1594938295061-6e7b1f229cd6?q=80&w=1400&auto=format&fit=crop"]}
                    alt="Cleaning"
                    className="w-full h-full object-cover rounded-3xl"
                  />
                </div>
                <div className="absolute -bottom-5 -left-5 bg-white shadow-xl border border-slate-200 rounded-2xl p-4 flex items-center gap-3">
                  <Calendar className="h-6 w-6 text-sky-600"/>
                  <div className="text-sm">
                    <div className="font-semibold">Same-week availability</div>
                    <div className="text-slate-500">Request a time that suits you</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-16 md:py-24 bg-gradient-to-b from-white to-sky-50/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <h2 className="text-2xl sm:text-3xl font-bold">Popular Services</h2>
            {loadingServices && <div className="text-sm text-slate-500 flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin"/> Loading...</div>}
          </div>
          <p className="mt-2 text-slate-600 max-w-2xl">Tailored cleaning for homes, rentals and businesses. Fully insured and checklist-driven.</p>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((s: any) => (
              <a key={s.id} href={`/#contact?service=${encodeURIComponent(s.slug || s.name)}`} className="group rounded-2xl border border-slate-200 bg-white overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-[16/9] w-full bg-slate-100">
                  <SafeImg sources={[...(SERVICE_IMAGES[s.slug] || SERVICE_IMAGES.default), svgPlaceholder("")]} alt={s.name} className="w-full h-full object-cover" />
                </div>
                <div className="p-5">
                  <div className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-full bg-sky-50 flex items-center justify-center">
                      {s.icon ? React.createElement(s.icon, { className: "h-4 w-4 text-sky-600" }) : <Sparkles className="h-4 w-4 text-sky-600"/>}
                    </div>
                    <div>
                      <div className="font-semibold group-hover:text-sky-700">{s.name}</div>
                      <div className="text-sm text-slate-600 mt-1">{s.short_description}</div>
                    </div>
                  </div>
                  <div className="mt-4 inline-flex items-center text-sm text-sky-700">Get a quote <ChevronRight className="h-4 w-4"/></div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Numbers / Stats band */}
      <section id="numbers" className="relative py-14 md:py-20">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-sky-900 to-slate-900" />
          <SafeImg
            sources={["/stats-bg.jpg", "https://images.unsplash.com/photo-1581579188871-45ea61f2a0c8?q=80&w=1600&auto=format&fit=crop", svgPlaceholder("")]}
            alt="background"
            className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-slate-900/30" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-white text-center">
            <Stat icon={Smile} value="1000+" label="Happy Customers" />
            <Stat icon={ThumbsUp} value="100%" label="Service Guarantee" />
            <Stat icon={Users} value="25" label="Experts" />
            <Stat icon={Building2} value="500+" label="Properties cleaned" />
          </div>
        </div>
      </section>

      {/* Why Us */}
      <section id="why" className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold">Why choose {brand.displayMain}?</h2>
            <ul className="mt-6 space-y-4">
              {[
                "Real estate-ready bond clean checklists",
                "Eco-friendly products available on request",
                "Fully insured, police-checked team",
                "Transparent pricing and photo reports",
                "100% satisfaction guarantee",
              ].map((t, i) => (
                <li key={i} className="flex items-start gap-3 text-slate-700">
                  <CheckCircle2 className="h-5 w-5 text-sky-600 mt-0.5"/>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-semibold text-lg">Fast Quote</h3>
            <p className="text-sm text-slate-600">Tell us a few details and we will confirm availability.</p>
            <form onSubmit={submitLead} className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4" id="quote-form">
              <input name="name" required placeholder="Full name" className="rounded-xl border border-slate-300 px-4 py-2"/>
              <input name="phone" required placeholder="Phone" className="rounded-xl border border-slate-300 px-4 py-2"/>
              <input name="email" type="email" placeholder="Email" className="rounded-xl border border-slate-300 px-4 py-2 sm:col-span-2"/>
              <select name="service" className="rounded-xl border border-slate-300 px-4 py-2">
                <option value="">Select service</option>
                {services.map((s: any) => <option key={s.id} value={s.slug || s.name}>{s.name}</option>)}
              </select>
              <input name="date" type="date" className="rounded-xl border border-slate-300 px-4 py-2"/>
              <input name="address" placeholder="Address / Suburb" className="rounded-xl border border-slate-300 px-4 py-2 sm:col-span-2"/>
              <textarea name="notes" placeholder="Notes (pet, bedrooms, carpets, etc.)" className="rounded-xl border border-slate-300 px-4 py-2 sm:col-span-2" rows={3} />
              <div className="flex flex-col sm:flex-row gap-3 sm:col-span-2">
                <button disabled={leadLoading} className="inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 bg-sky-600 hover:bg-sky-700 text-white shadow">
                  {leadLoading ? (<><Loader2 className="h-4 w-4 animate-spin"/> Sending...</>) : (<>Request Quote <ChevronRight className="h-4 w-4"/></>)}
                </button>
                <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-2xl px-5 py-3 border border-sky-600 text-sky-700 hover:bg-sky-50">
                  <MessageCircle className="h-4 w-4"/> WhatsApp us
                </a>
              </div>
              {leadDone && <p className="text-green-700 text-sm sm:col-span-2">Thanks! We received your request and will be in touch shortly.</p>}
            </form>
            <div className="mt-3 text-xs text-slate-500 flex items-center gap-2"><ShieldCheck className="h-4 w-4"/> Your details are encrypted in transit.</div>
          </div>
        </div>
      </section>

      {/* Service Areas */}
      <section id="areas" className="py-16 md:py-24 bg-sky-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold">Proudly servicing Darwin & surrounds</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {serviceAreas.map((a) => (
              <div key={a} className="flex items-center gap-2 rounded-xl border border-sky-100 bg-white p-3 shadow-sm">
                <MapPin className="h-5 w-5 text-sky-600"/> {a}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section id="reviews" className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ReviewsRail items={reviews} loading={loadingReviews} />
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-16 md:py-24 bg-sky-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold">Transparent pricing (AUD)</h2>
          <p className="mt-2 text-slate-600">Indicative packages - final quote depends on size/condition. GST inclusive.</p>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-sm">
              <h3 className="font-semibold text-lg">Bond Clean</h3>
              <p className="text-slate-600 mt-1">End of lease, real-estate checklist</p>
              <div className="mt-4 text-3xl font-bold text-slate-900">from $299</div>
              <ul className="mt-4 space-y-2 text-sm text-slate-700">
                <li>Kitchen + bathrooms + bedrooms</li>
                <li>Oven, rangehood, skirtings, tracks</li>
                <li>Invoice & photos for agent</li>
              </ul>
              <a href="#contact" className="mt-6 inline-flex items-center gap-2 rounded-2xl px-5 py-3 bg-sky-600 hover:bg-sky-700 text-white">Get a Bond Quote <ChevronRight className="h-4 w-4"/></a>
            </div>
            <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-sm">
              <h3 className="font-semibold text-lg">Regular Clean</h3>
              <p className="text-slate-600 mt-1">Weekly / fortnightly</p>
              <div className="mt-4 text-3xl font-bold text-slate-900">from $99</div>
              <ul className="mt-4 space-y-2 text-sm text-slate-700">
                <li>Bathrooms, kitchen, surfaces</li>
                <li>Floors vacuum & mop</li>
                <li>Supplies included</li>
              </ul>
              <a href="#contact" className="mt-6 inline-flex items-center gap-2 rounded-2xl px-5 py-3 bg-sky-600 hover:bg-sky-700 text-white">Start Regular Service <ChevronRight className="h-4 w-4"/></a>
            </div>
            <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-sm">
              <h3 className="font-semibold text-lg">Commercial / Office</h3>
              <p className="text-slate-600 mt-1">Tailored plans for businesses</p>
              <div className="mt-4 text-3xl font-bold text-slate-900">POA</div>
              <ul className="mt-4 space-y-2 text-sm text-slate-700">
                <li>After-hours available</li>
                <li>Carpets, windows, bins</li>
                <li>Insured & WHS compliant</li>
              </ul>
              <a href="#contact" className="mt-6 inline-flex items-center gap-2 rounded-2xl px-5 py-3 bg-sky-600 hover:bg-sky-700 text-white">Request Site Visit <ChevronRight className="h-4 w-4"/></a>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 md:py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold">Frequently asked questions</h2>
          <div className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            <FaqItem q="Do you guarantee bond back?" a="Yes - if an agent lists items from our checklist, we'll return and rectify promptly."/>
            <FaqItem q="Do you bring equipment and chemicals?" a="Yes, everything is supplied. Eco-friendly options available on request."/>
            <FaqItem q="Are you insured and police-checked?" a="Yes, public liability insurance and verified police checks."/>
            <FaqItem q="Which areas do you cover?" a="Darwin CBD, Palmerston, Casuarina, Howard Springs, Humpty Doo and surrounds."/>
            <FaqItem q="How do I get a quote?" a="Use the form above or call us - most quotes can be given same-day."/>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 bg-gradient-to-r from-sky-600 to-blue-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h3 className="text-2xl sm:text-3xl font-semibold">Ready for a spotless property?</h3>
          <p className="mt-2 text-sky-100">Speak to our friendly team for a fast, obligation-free quote.</p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <a href={`tel:${brand.phone}`} className="inline-flex items-center gap-2 rounded-2xl px-5 py-3 bg-white text-sky-700 hover:bg-slate-100">
              <Phone className="h-4 w-4"/> {brand.phone}
            </a>
            <a href={`mailto:${brand.email}`} className="inline-flex items-center gap-2 rounded-2xl px-5 py-3 border border-white/60 hover:bg-white/10">
              <Mail className="h-4 w-4"/> {brand.email}
            </a>
            <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-2xl px-5 py-3 border border-white/60 hover:bg-white/10">
              <MessageCircle className="h-4 w-4"/> WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold">Contact us</h2>
            <p className="mt-2 text-slate-600">Prefer to send details? Use the form and our team will reply with a tailored quote.</p>
            <div className="mt-6 rounded-2xl border border-slate-200 p-6 bg-white shadow-sm">
              <form onSubmit={submitLead} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input name="name" required placeholder="Full name" className="rounded-xl border border-slate-300 px-4 py-2"/>
                <input name="phone" required placeholder="Phone" className="rounded-xl border border-slate-300 px-4 py-2"/>
                <input name="email" type="email" placeholder="Email" className="rounded-xl border border-slate-300 px-4 py-2 sm:col-span-2"/>
                <select name="service" className="rounded-xl border border-slate-300 px-4 py-2">
                  <option value="">Select service</option>
                  {services.map((s: any) => <option key={s.id} value={s.slug || s.name}>{s.name}</option>)}
                </select>
                <input name="date" type="date" className="rounded-xl border border-slate-300 px-4 py-2"/>
                <textarea name="notes" placeholder="Notes" className="rounded-xl border border-slate-300 px-4 py-2 sm:col-span-2" rows={4} />
                <button disabled={leadLoading} className="inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 bg-sky-600 hover:bg-sky-700 text-white shadow sm:col-span-2">
                  {leadLoading ? (<><Loader2 className="h-4 w-4 animate-spin"/> Sending...</>) : (<>Send Message <ChevronRight className="h-4 w-4"/></>)}
                </button>
                {leadDone && <p className="text-green-700 text-sm sm:col-span-2">Thanks! We will contact you shortly.</p>}
              </form>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm h-max">
            <h3 className="font-semibold text-lg">Business details</h3>
            <ul className="mt-4 space-y-3 text-slate-700">
              <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-sky-600"/> {brand.phone}</li>
              <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-sky-600"/> {brand.email}</li>
              <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-sky-600"/> Darwin & Surrounds</li>
              <li className="flex items-center gap-2"><Clock className="h-4 w-4 text-sky-600"/> Mon-Sat, 8am-6pm</li>
            </ul>
            <div className="mt-6 text-sm text-slate-500">ABN - Public Liability Insurance - Police Checks on request</div>
          </div>
        </div>
      </section>

      {/* Floating WhatsApp button */}
      <a
        href={WA_LINK}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 rounded-full px-5 py-3 bg-green-500 text-white shadow-lg hover:bg-green-600"
      >
        <MessageCircle className="h-5 w-5"/> WhatsApp
      </a>

      {/* Floating Call button (mobile only) */}
      <a
        href={`tel:${brand.phone}`}
        className="fixed bottom-6 left-6 z-50 inline-flex md:hidden items-center gap-2 rounded-full px-5 py-3 bg-sky-600 text-white shadow-lg hover:bg-sky-700"
      >
        <Phone className="h-5 w-5"/> Call us
      </a>

      {/* Footer */}
      <footer className="border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-sm text-slate-500 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="flex items-center gap-2">
            <SafeImg sources={LOGO_CANDIDATES} alt="Logo" className="h-6 w-6 object-contain" />
            <span>© {new Date().getFullYear()} {brand.legalName}. All rights reserved.</span>
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-sky-700">Privacy</a>
            <a href="#" className="hover:text-sky-700">Terms</a>
            <a href="#" className="hover:text-sky-700">Sitemap</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
