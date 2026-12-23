import { useState } from "react";
import Reveal from "./Reveal";
import JourneyDemo from "./JourneyDemos";

// Features grouped by what the person is actually trying to do, not by module name.
const journey = [
  {
    n: "01", span: "desktop:col-span-5", tone: "bg-cream", stage: "Find", line: "Stop refreshing listing sites.",
    items: [
      ["Saved properties", "Keep a shortlist and come back to it from any device."],
      ["Compare", "Put price, size and location side by side before you call anyone."],
      ["Listing alerts", "Tell us the area and budget once. We ping you when something fits."],
    ],
  },
  {
    n: "02", span: "desktop:col-span-7", tone: "bg-white ring-1 ring-neutral-200", stage: "Check", line: "Know what you are buying before you pay.",
    items: [
      ["Title and legal documents", "Read the papers in the app and book a surveyor to confirm the boundaries."],
      ["Inspections and tours", "Pick a slot, choose what gets inspected, and track every booking."],
      ["Area safety", "See how the neighbourhood around a property looks before you commit."],
      ["Verified identities", "Everyone completes KYC, buyers and sellers alike."],
    ],
  },
  {
    n: "03", span: "desktop:col-span-7", tone: "bg-brand text-white", dark: true, stage: "Close", line: "Money moves only when conditions are met.",
    items: [
      ["Digital offers", "Make an offer, watch its status, withdraw it if you change your mind."],
      ["Escrow", "Your deposit is held against clear conditions with a closing tracker."],
      ["Co-ownership", "Buying with family or friends? Set the shares and agree the terms in-app."],
      ["Legal advice", "Message a legal advisor directly at any point in the deal."],
    ],
  },
  {
    n: "04", span: "desktop:col-span-5", tone: "bg-white ring-1 ring-neutral-200", stage: "Live", line: "And it keeps working after the keys change hands.",
    items: [
      ["Rent and wallet", "Pay rent, see receipts, top up your wallet."],
      ["Maintenance", "Report a fault and follow it until it is fixed."],
      ["Landlord tools", "Applications, cash flow, lease expiries and inspections in one dashboard."],
      ["Agent tools", "Listings, clients, appointments and commissions."],
    ],
  },
];

// Feeds the cursor position to the tile's spotlight.
const track = (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
};

const Tile = ({ n, stage, line, items, tone, dark }) => {
  const [active, setActive] = useState(0);
  const [title] = items[active];
  return (
    <article onMouseMove={track} className={`rb-spot relative flex h-full flex-col overflow-hidden rounded-3xl p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand/10 tablet:p-7 ${tone}`}>
      <div className="flex items-baseline gap-3">
        <span className={`text-sm font-bold ${dark ? "text-sun" : "text-brand"}`}>{n}</span>
        <h3 className={`text-2xl font-extrabold ${dark ? "text-white" : "text-brand"}`}>{stage}</h3>
      </div>
      <p className={`mt-1 text-sm ${dark ? "text-brand-ink" : "text-neutral-600"}`}>{line}</p>

      <div className="mt-5 flex flex-wrap gap-2">
        {items.map(([t], i) => (
          <button key={t} type="button" aria-pressed={active === i} onClick={() => setActive(i)}
            className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 ${dark
              ? `focus-visible:outline-white ${active === i ? "border-white bg-white text-brand" : "border-white/30 text-white hover:bg-white/10"}`
              : `focus-visible:outline-brand ${active === i ? "border-brand bg-brand text-white" : "border-brand/20 bg-white text-brand hover:border-brand"}`}`}>
            {t}
          </button>
        ))}
      </div>

      {/* All descriptions share one grid cell, so the tile keeps the tallest one's height. */}
      <div className="mt-4 grid [&>*]:col-start-1 [&>*]:row-start-1">
        {items.map(([t, d], i) => (
          <p key={t} aria-hidden={active !== i} className={`text-sm leading-relaxed transition-opacity duration-300 ${active === i ? "opacity-100" : "invisible opacity-0"} ${dark ? "text-brand-ink" : "text-neutral-600"}`}>{d}</p>
        ))}
      </div>

      <div className="mt-auto pt-5">
        <div role="group" aria-label={`${title}, sample preview`} className={`h-60 rounded-2xl p-4 text-xs text-neutral-900 ${dark ? "bg-cream" : tone === "bg-cream" ? "bg-white" : "bg-surface"}`}>
          <div key={title} className="flex h-full flex-col justify-center gap-2"><JourneyDemo name={title} /></div>
        </div>
      </div>
    </article>
  );
};

const JourneyBento = () => (
  <div className="mt-14 grid gap-4 desktop:grid-cols-12">
    {journey.map(({ span, ...stage }, i) => (
      <Reveal key={stage.n} delay={(i % 2) * 120} className={`min-w-0 ${span}`}><Tile {...stage} /></Reveal>
    ))}
  </div>
);

export default JourneyBento;
