import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight, MapPin, Plus } from "lucide-react";
import { useAuth } from "../lib/auth";
import { homeFor } from "../lib/roles";
import { SiteHeader, SiteFooter } from "../components/SiteChrome";
import { SignUpArt, VerifyArt, FindArt, CheckArt, EscrowArt } from "../components/StepArt";
import hero from "../assets/lagos-hero.jpg";
import roleBuyer from "../assets/role-buyer.jpg";
import roleTenant from "../assets/role-tenant.jpg";
import roleLandlord from "../assets/role-landlord.jpg";
import roleSeller from "../assets/role-seller.jpg";
import roleAgent from "../assets/role-agent.jpg";

// Fades children up once they scroll into view.
const Reveal = ({ children, delay = 0, className = "" }) => {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} style={{ "--d": `${delay}ms` }} className={`rb-reveal ${seen ? "is-in" : ""} ${className}`}>{children}</div>;
};

// Features grouped by what the person is actually trying to do, not by module name.
const journey = [
  {
    n: "01", stage: "Find", line: "Stop refreshing listing sites.",
    items: [
      ["Saved properties", "Keep a shortlist and come back to it from any device."],
      ["Compare", "Put price, size and location side by side before you call anyone."],
      ["Listing alerts", "Tell us the area and budget once. We ping you when something fits."],
    ],
  },
  {
    n: "02", stage: "Check", line: "Know what you are buying before you pay.",
    items: [
      ["Title and legal documents", "Read the papers in the app and book a surveyor to confirm the boundaries."],
      ["Inspections and tours", "Pick a slot, choose what gets inspected, and track every booking."],
      ["Area safety", "See how the neighbourhood around a property looks before you commit."],
      ["Verified identities", "Everyone completes KYC, buyers and sellers alike."],
    ],
  },
  {
    n: "03", stage: "Close", line: "Money moves only when conditions are met.",
    items: [
      ["Digital offers", "Make an offer, watch its status, withdraw it if you change your mind."],
      ["Escrow", "Your deposit is held against clear conditions with a closing tracker."],
      ["Co-ownership", "Buying with family or friends? Set the shares and agree the terms in-app."],
      ["Legal advice", "Message a legal advisor directly at any point in the deal."],
    ],
  },
  {
    n: "04", stage: "Live", line: "And it keeps working after the keys change hands.",
    items: [
      ["Rent and wallet", "Pay rent, see receipts, top up your wallet."],
      ["Maintenance", "Report a fault and follow it until it is fixed."],
      ["Landlord tools", "Applications, cash flow, lease expiries and inspections in one dashboard."],
      ["Agent tools", "Listings, clients, appointments and commissions."],
    ],
  },
];

// Each role gets its own photo and a small illustrative card (sample data, not live figures).
const roles = [
  { id: "buyer", label: "Buyers", img: roleBuyer, alt: "New residential developments in Lagos at dusk", head: "Buy with the paperwork in front of you.", body: "Shortlist, inspect, offer and pay through escrow. Every document ends up in one closing package you can hand to your lawyer.", chip: ["Offer accepted", "3 Bed Duplex, Lekki", "Next: deposit into escrow"] },
  { id: "tenant", label: "Tenants", img: roleTenant, alt: "Apartment blocks among trees in a Lagos neighbourhood", head: "Rent without chasing anyone.", body: "Apply online, pay rent, report repairs and message your landlord in the same place, long after move-in day.", chip: ["Rent due in 5 days", "2 Bed Flat, Yaba", "Pay from your wallet"] },
  { id: "landlord", label: "Landlords", img: roleLandlord, alt: "A curved apartment tower against a bright sky", head: "See the whole portfolio at a glance.", body: "Review applications, watch cash flow, and get ahead of lease expiries instead of finding out the week before.", chip: ["Lease ends in 30 days", "Block B, Flat 4", "Send renewal offer"] },
  { id: "seller", label: "Sellers", img: roleSeller, alt: "The Lagos waterfront and skyline", head: "Sell to verified buyers, close cleanly.", body: "Publish your listing with media and documents, answer offers, and follow the sale from accepted offer to sold.", chip: ["New offer received", "4 Bed Terrace, Victoria Island", "Verified buyer"] },
  { id: "agent", label: "Agents", img: roleAgent, alt: "An aerial view of a busy Lagos street", head: "Run your book of business.", body: "Keep listings, clients and commissions in order so your time goes to closing, not admin.", chip: ["Viewing booked", "Saturday, 11:00", "Client: verified"] },
];

const steps = [
  ["Create your account", "Sign up with your email and phone. It takes about a minute.", SignUpArt],
  ["Get verified", "Add your ID, proof of income and a photo so everyone on the platform is real. It is how we keep fake listings and fake buyers out.", VerifyArt],
  ["Find it, or list it", "Search, compare and set alerts, or publish your own listing with photos and documents.", FindArt],
  ["Check before you commit", "Read the title documents, book an inspection, ask a legal advisor. Take your time: no money moves until you are ready.", CheckArt],
  ["Close through escrow", "Make your offer, fund escrow and follow the closing steps to handover. Money is released as each condition is met.", EscrowArt],
];

const trust = [
  ["Verified people", "Government ID, proof of income and a photo before anyone transacts."],
  ["Escrow, not promises", "Deposits sit in escrow and release against conditions you can see."],
  ["Paper trail by default", "Offers, legal documents and agreements are stored with the deal."],
  ["A lawyer a message away", "Ask before you sign, not after."],
];

const faqs = [
  ["Is it free to create an account?", "Yes. Creating an account and browsing is free. If any transaction fee applies, you will see it before you pay."],
  ["Why do I have to verify my identity?", "Property deals attract fraud, and the other person deserves to know who they are dealing with. Verification means a government ID, proof of income and a passport photo, and it is what lets you make offers, fund escrow or list property."],
  ["How does escrow protect my money?", "When you pay a deposit it is held against a set of conditions, such as title checks and inspection, instead of going straight to the seller. You can follow each condition and the closing steps from your dashboard."],
  ["Can I buy with other people?", "Yes. Co-ownership lets you create a group, invite members by email, set each person's share and agree the terms in one place."],
  ["What if I need legal help?", "You can message a legal advisor from inside the app at any stage, and book a surveyor to confirm boundaries before you buy."],
  ["Does Residebase sell or guarantee properties?", "No. Residebase is the platform that connects people and gives them the tools to deal safely. Always do your own checks before you commit money. See our Terms for the details."],
];

const ticker = ["Saved properties", "Compare", "Listing alerts", "Digital offers", "Escrow", "Title documents", "Inspections", "Co-ownership", "Legal advice", "Rent payments", "Maintenance"];

const Landing = () => {
  const { user } = useAuth();
  const [idx, setIdx] = useState(0);
  const [hold, setHold] = useState(false);
  const [inView, setInView] = useState(false);
  const rolesRef = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
    if (rolesRef.current) io.observe(rolesRef.current);
    return () => io.disconnect();
  }, []);
  const go = (i) => setIdx((i + roles.length) % roles.length);
  const playing = inView && !hold;
  const primary = user ? homeFor(user.role) : "/signup";

  return (
    <div className="theme-tenant min-h-screen overflow-x-clip scroll-smooth bg-white font-inter text-neutral-900">
      <SiteHeader user={user} />

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl gap-12 px-5 pb-16 pt-12 desktop:grid-cols-[1.15fr_1fr] desktop:items-center desktop:gap-16 desktop:pb-24 desktop:pt-20">
        <div>
          <p className="rb-rise flex items-center gap-2 text-sm font-medium text-brand">
            <span className="rb-pulse size-2 rounded-full bg-sun" /> Property, done properly
          </p>
          <h1 className="rb-rise mt-5 text-[2.6rem] font-extrabold leading-[1.05] tracking-tight tablet:text-6xl" style={{ "--d": "100ms" }}>
            Buy, rent or sell without the{" "}
            <span className="relative whitespace-nowrap text-brand">
              runaround
              <svg aria-hidden viewBox="0 0 300 12" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-2 w-full text-sun">
                <path d="M2 8 C 60 2, 120 11, 190 5 S 270 4, 298 7" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset="1">
                  <animate attributeName="stroke-dashoffset" from="1" to="0" dur="1s" begin="0.7s" fill="freeze" />
                </path>
              </svg>
            </span>
            .
          </h1>
          <p className="rb-rise mt-6 max-w-lg text-lg leading-relaxed text-neutral-600" style={{ "--d": "220ms" }}>
            Residebase puts verified people, escrow, digital offers and every document in one place, so a property deal feels less like a gamble.
          </p>
          <div className="rb-rise mt-9 flex flex-col gap-3 tablet:flex-row tablet:items-center" style={{ "--d": "340ms" }}>
            <Link to={primary} className="group inline-flex items-center justify-center gap-2 rounded-full bg-brand px-7 py-4 text-sm font-semibold text-white transition hover:bg-brand-accent">
              {user ? "Open dashboard" : "Create a free account"} <ArrowRight size={16} className="transition group-hover:translate-x-1" />
            </Link>
            {!user && <Link to="/login" className="px-4 py-3 text-center text-sm font-semibold text-brand underline-offset-4 hover:underline">I already have an account</Link>}
          </div>
        </div>

        <div className="rb-rise relative mx-auto w-full max-w-sm tablet:max-w-md" style={{ "--d": "200ms" }}>
          <div className="aspect-[4/5] overflow-hidden rounded-b-3xl rounded-t-[999px] bg-cream">
            <img src={hero} alt="Aerial view of a residential neighbourhood in Lagos under a stormy evening sky" className="rb-settle size-full object-cover" />
          </div>
          <div className="rb-drift absolute -left-4 bottom-14 w-56 rounded-2xl bg-white p-4 shadow-xl shadow-brand/15 tablet:-left-12">
            <div className="flex items-center justify-between text-[11px] font-medium text-neutral-500">
              <span>Escrow</span><span className="rounded-full bg-positive/10 px-2 py-0.5 text-positive">Funded</span>
            </div>
            <p className="mt-1 text-xl font-bold">₦45,000,000</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-neutral-100"><div className="h-full w-3/5 rounded-full bg-brand" /></div>
            <p className="mt-2 text-[11px] text-neutral-500">Step 3 of 5: title verified</p>
          </div>
          <div className="rb-drift absolute -right-3 top-28 flex items-center gap-2 rounded-full bg-white py-2 pl-2 pr-4 text-xs font-medium shadow-lg shadow-brand/15 tablet:-right-8" style={{ "--d": "1500ms" }}>
            <span className="grid size-7 place-items-center rounded-full bg-sun text-white"><MapPin size={14} /></span> New match in Ikoyi
          </div>
        </div>
      </section>

      {/* Ticker */}
      <div aria-hidden className="overflow-hidden border-y border-neutral-200 bg-cream py-4">
        <div className="rb-marquee flex w-max gap-10 whitespace-nowrap text-sm font-medium text-brand">
          {[...ticker, ...ticker].map((t, i) => <span key={i} className="flex items-center gap-10">{t}<span className="size-1.5 rounded-full bg-sun" /></span>)}
        </div>
      </div>

      {/* Journey */}
      <section id="journey" className="mx-auto max-w-6xl scroll-mt-16 px-5 py-20 desktop:py-28">
        <Reveal className="max-w-2xl">
          <h2 className="text-3xl font-extrabold tracking-tight tablet:text-4xl">Built around what you are actually trying to do</h2>
          <p className="mt-4 text-neutral-600">A property deal has four stages. Residebase has something for each one, and they share the same account, documents and messages.</p>
        </Reveal>
        <div className="mt-14 divide-y divide-neutral-200 border-y border-neutral-200">
          {journey.map(({ n, stage, line, items }) => (
            <Reveal key={n}>
              <div className="grid gap-6 py-10 desktop:grid-cols-[18rem_1fr] desktop:gap-12">
                <div>
                  <span className="text-sm font-bold text-sun">{n}</span>
                  <h3 className="mt-1 text-2xl font-extrabold text-brand">{stage}</h3>
                  <p className="mt-2 text-sm text-neutral-600">{line}</p>
                </div>
                <ul className="grid gap-x-10 gap-y-6 tablet:grid-cols-2">
                  {items.map(([t, d]) => (
                    <li key={t}>
                      <p className="font-semibold">{t}</p>
                      <p className="mt-1 text-sm leading-relaxed text-neutral-600">{d}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Roles: auto-playing carousel. The progress bar's CSS animation drives the timing, so pausing stays in sync. */}
      <section id="roles" ref={rolesRef} className="scroll-mt-16 overflow-x-clip bg-cream py-20 desktop:py-28" aria-roledescription="carousel" aria-label="Who Residebase is for">
        <div className="mx-auto max-w-6xl px-5" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
          <Reveal><h2 className="max-w-xl text-3xl font-extrabold tracking-tight tablet:text-4xl">One platform, whichever side of the deal you are on</h2></Reveal>

          <div className="mt-10 flex items-end gap-4">
            <div role="tablist" aria-label="Roles" className="flex flex-1 gap-3 overflow-x-auto tablet:gap-6">
              {roles.map(({ id, label }, i) => (
                <button key={id} role="tab" aria-selected={idx === i} type="button" onClick={() => go(i)}
                  className={`group relative shrink-0 pb-3 text-sm font-semibold transition ${idx === i ? "text-brand" : "text-neutral-500 hover:text-neutral-800"}`}>
                  <span className="block px-1">{label}</span>
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-brand/15" />
                  {idx === i && (
                    <span key={idx} onAnimationEnd={() => go(idx + 1)}
                      className={`rb-progress absolute inset-x-0 bottom-0 h-0.5 bg-brand ${playing ? "" : "is-paused"}`} style={{ "--dur": "7s" }} />
                  )}
                </button>
              ))}
            </div>
            <div className="mb-2 hidden gap-2 tablet:flex">
              <button type="button" aria-label="Previous" onClick={() => go(idx - 1)} className="grid size-9 place-items-center rounded-full border border-brand/25 text-brand transition hover:bg-brand hover:text-white"><ChevronLeft size={18} /></button>
              <button type="button" aria-label="Next" onClick={() => go(idx + 1)} className="grid size-9 place-items-center rounded-full border border-brand/25 text-brand transition hover:bg-brand hover:text-white"><ChevronRight size={18} /></button>
            </div>
          </div>

          <div aria-live={playing ? "off" : "polite"} className="mt-10 grid [&>*]:col-start-1 [&>*]:row-start-1">
            {roles.map((r, i) => {
              const on = i === idx;
              const side = i < idx ? "-translate-x-10" : "translate-x-10";
              return (
                <div key={r.id} role="tabpanel" aria-roledescription="slide" aria-label={`${i + 1} of ${roles.length}`} aria-hidden={!on} inert={!on}
                  className={`grid gap-10 transition-[opacity,transform] duration-700 ease-out desktop:grid-cols-2 desktop:items-center ${on ? "translate-x-0 opacity-100" : `pointer-events-none opacity-0 ${side}`}`}>
                  <div>
                    <h3 className="text-2xl font-bold tracking-tight tablet:text-3xl">{r.head}</h3>
                    <p className="mt-4 max-w-md leading-relaxed text-neutral-600">{r.body}</p>
                    <Link to={primary} className="group mt-7 inline-flex items-center gap-2 text-sm font-semibold text-brand">
                      {user ? "Open dashboard" : "Create your account"} <ArrowUpRight size={16} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                  <div className="relative">
                    <div className="overflow-hidden rounded-3xl">
                      <img src={r.img} alt={r.alt} loading="lazy" className={`aspect-[4/3] size-full object-cover ${on ? "rb-pan" : ""}`} />
                    </div>
                    <div className={`absolute -bottom-5 left-4 w-60 rounded-2xl bg-white p-4 shadow-xl shadow-brand/15 tablet:-left-6 ${on ? "rb-drift" : ""}`}>
                      <p className="flex items-center gap-2 text-[11px] font-semibold text-brand"><span className="size-1.5 rounded-full bg-sun" />{r.chip[0]}</p>
                      <p className="mt-1 text-sm font-bold">{r.chip[1]}</p>
                      <p className="mt-0.5 text-xs text-neutral-500">{r.chip[2]}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl scroll-mt-16 px-5 py-20 desktop:py-28">
        <Reveal className="max-w-2xl">
          <h2 className="text-3xl font-extrabold tracking-tight tablet:text-4xl">From sign-up to keys in five steps</h2>
          <p className="mt-4 text-neutral-600">No special knowledge needed. Each step tells you what comes next.</p>
        </Reveal>
        <ol className="mt-16 space-y-16 desktop:space-y-24">
          {steps.map(([t, d, Art], i) => (
            <li key={t} className="grid items-center gap-8 desktop:grid-cols-2 desktop:gap-20">
              <Reveal className={i % 2 ? "desktop:order-2" : ""}>
                <div className="mx-auto aspect-[4/3] w-full max-w-md overflow-hidden rounded-3xl bg-cream p-4 ring-1 ring-brand/10">
                  <Art />
                </div>
              </Reveal>
              <Reveal delay={120} className={i % 2 ? "desktop:order-1" : ""}>
                <span className="grid size-11 place-items-center rounded-full bg-brand text-sm font-bold text-white">{i + 1}</span>
                <h3 className="mt-5 text-2xl font-extrabold tracking-tight tablet:text-3xl">{t}</h3>
                <p className="mt-3 max-w-md leading-relaxed text-neutral-600">{d}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* Trust */}
      <section id="trust" className="scroll-mt-16 bg-cream py-20 desktop:py-28">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 desktop:grid-cols-[1fr_1.2fr]">
          <Reveal>
            <h2 className="text-3xl font-extrabold tracking-tight tablet:text-4xl">Property is the biggest payment most people ever make.</h2>
            <p className="mt-4 text-neutral-600">So we built the protective parts first: verification, escrow and a record of everything agreed.</p>
          </Reveal>
          <ul className="grid gap-8 tablet:grid-cols-2">
            {trust.map(([t, d], i) => (
              <li key={t} className="list-none">
                <Reveal delay={i * 90}>
                  <div className="border-t-2 border-brand pt-4">
                    <p className="flex items-center gap-2 font-bold"><Check size={16} className="text-positive" />{t}</p>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-600">{d}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto grid max-w-6xl scroll-mt-16 gap-12 px-5 py-20 desktop:grid-cols-[1fr_1.6fr] desktop:py-28">
        <Reveal>
          <h2 className="text-3xl font-extrabold tracking-tight tablet:text-4xl">Questions people ask first</h2>
          <p className="mt-4 text-neutral-600">Something else on your mind? Our <Link to="/terms" className="font-medium text-brand underline-offset-4 hover:underline">terms</Link> and <Link to="/privacy" className="font-medium text-brand underline-offset-4 hover:underline">privacy policy</Link> cover the detail.</p>
        </Reveal>
        <Reveal delay={100}>
          <div className="divide-y divide-neutral-200 border-y border-neutral-200">
            {faqs.map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-semibold marker:hidden [&::-webkit-details-marker]:hidden">
                  {q}
                  <Plus size={18} className="shrink-0 text-brand transition-transform duration-300 group-open:rotate-45" />
                </summary>
                <p className="rb-rise mt-3 max-w-xl text-sm leading-relaxed text-neutral-600">{a}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </section>

      {/* CTA */}
      <section className="bg-brand text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 px-5 py-16 desktop:flex-row desktop:items-center desktop:justify-between desktop:py-20">
          <Reveal className="max-w-xl">
            <h2 className="text-3xl font-extrabold tracking-tight tablet:text-4xl">Your next move starts with an account.</h2>
            <p className="mt-3 text-brand-ink">Free to join. Sign up takes about a minute.</p>
          </Reveal>
          <Reveal delay={120}>
            <Link to={primary} className="group inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-sm font-semibold text-brand transition hover:bg-cream">
              {user ? "Open dashboard" : "Create a free account"} <ArrowRight size={16} className="transition group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </section>

      <SiteFooter user={user} />
    </div>
  );
};

export default Landing;
