// Small interactive illustrations for the journey bento. All names and figures are sample data.
import { useState } from "react";
import { Bell, CalendarCheck, Check, FileText, Heart, Lock, Send, ShieldCheck, Unlock, Wrench } from "lucide-react";

const press = "cursor-pointer transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";
const Row = ({ children, i = 0, className = "" }) => (
  <div style={{ "--d": `${i * 80}ms` }} className={`rb-rise flex items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white px-3 py-2 ${className}`}>{children}</div>
);
const Bar = ({ pct, className = "bg-brand" }) => (
  <div className="h-1.5 shrink-0 overflow-hidden rounded-full bg-brand/15"><div className={`h-full rounded-full transition-[width] duration-500 ${className}`} style={{ width: `${pct}%` }} /></div>
);

const Saved = () => {
  const [liked, setLiked] = useState([0]);
  return (
    <>
      {["3 Bed Duplex, Lekki", "2 Bed Flat, Yaba", "4 Bed Terrace, Ikoyi"].map((t, i) => {
        const on = liked.includes(i);
        return (
          <Row key={t} i={i}>
            <span>{t}</span>
            <button type="button" aria-pressed={on} aria-label={`Save ${t}`} onClick={() => setLiked(on ? liked.filter((x) => x !== i) : [...liked, i])} className={`rounded-full p-1 ${press}`}>
              <Heart key={String(on)} size={16} className={on ? "rb-pop fill-danger text-danger" : "text-neutral-400"} />
            </button>
          </Row>
        );
      })}
    </>
  );
};

const Compare = () => {
  const [by, setBy] = useState("Price");
  const data = { Price: [["Lekki", "₦85m", 85], ["Ikoyi", "₦120m", 100]], Size: [["Lekki", "240 m²", 75], ["Ikoyi", "320 m²", 100]] };
  return (
    <>
      <div className="flex gap-2">
        {Object.keys(data).map((k) => (
          <button key={k} type="button" aria-pressed={by === k} onClick={() => setBy(k)} className={`rounded-full px-3 py-1 font-semibold ${press} ${by === k ? "bg-brand text-white" : "border border-neutral-200 bg-white text-neutral-600"}`}>{k}</button>
        ))}
      </div>
      {data[by].map(([n, v, pct], i) => (
        <Row key={n} i={i} className="!block">
          <p className="mb-1.5 flex justify-between"><span>{n}</span><b>{v}</b></p>
          <Bar pct={pct} className={i ? "bg-sun" : "bg-brand"} />
        </Row>
      ))}
    </>
  );
};

const Alerts = () => {
  const [max, setMax] = useState(60);
  const hits = [["2 Bed Flat, Surulere", 35], ["2 Bed Flat, Yaba", 48], ["3 Bed Duplex, Lekki", 85]].filter(([, p]) => p <= max);
  return (
    <>
      <label className="block rounded-xl border border-neutral-200 bg-white px-3 py-2">
        <span className="flex justify-between"><span>Budget</span><b>up to ₦{max}m</b></span>
        <input type="range" min="20" max="100" step="5" value={max} onChange={(e) => setMax(+e.target.value)} className="mt-1 w-full cursor-pointer accent-brand" />
      </label>
      <p aria-live="polite" className="flex items-center gap-2 font-semibold text-brand"><Bell key={hits.length} size={14} className="rb-pop" />{hits.length} sample {hits.length === 1 ? "match" : "matches"}</p>
      {hits.slice(-2).map(([n, p]) => <Row key={n}><span>{n}</span><b>₦{p}m</b></Row>)}
    </>
  );
};

const Docs = () => {
  const [open, setOpen] = useState(0);
  const docs = [["Certificate of Occupancy", "Names the holder and the permitted use."], ["Survey plan", "Shows the boundaries a surveyor can confirm."], ["Deed of assignment", "Records the transfer from seller to buyer."]];
  return docs.map(([t, d], i) => (
    <button key={t} type="button" aria-expanded={open === i} onClick={() => setOpen(i)} style={{ "--d": `${i * 80}ms` }} className={`rb-rise block w-full rounded-xl border bg-white px-3 py-2 text-left ${press} ${open === i ? "border-brand" : "border-neutral-200"}`}>
      <span className="flex items-center gap-2 font-semibold"><FileText size={14} className="text-brand" />{t}</span>
      {open === i && <span className="rb-rise mt-1 block text-neutral-500">{d}</span>}
    </button>
  ));
};

const Tours = () => {
  const [slot, setSlot] = useState(null);
  return (
    <>
      <p className="font-semibold">Pick a sample slot</p>
      <div className="grid grid-cols-3 gap-2">
        {["Fri 10:00", "Sat 11:00", "Sat 14:00", "Mon 09:00", "Tue 16:00", "Wed 12:00"].map((s) => (
          <button key={s} type="button" aria-pressed={slot === s} onClick={() => setSlot(s)} className={`rounded-lg border py-2 font-medium ${press} ${slot === s ? "border-brand bg-brand text-white" : "border-neutral-200 bg-white hover:border-brand"}`}>{s}</button>
        ))}
      </div>
      <p aria-live="polite" className="flex items-center gap-2 text-neutral-600"><CalendarCheck size={14} className="text-positive" />{slot ? `Inspection booked for ${slot}` : "Nothing booked yet"}</p>
    </>
  );
};

const Area = () => (
  <>
    <div aria-hidden className="relative mx-auto grid size-28 place-items-center">
      {[112, 80, 48].map((s) => <span key={s} style={{ width: s, height: s }} className="absolute rounded-full border border-brand/25 bg-brand/5" />)}
      <span className="rb-sweep absolute inset-0 rounded-full" />
      <span className="rb-pulse size-3 rounded-full bg-sun" />
    </div>
    <p className="text-center text-neutral-600">Look around the neighbourhood before you commit</p>
  </>
);

const Identity = () => (
  <>
    <div className="relative overflow-hidden rounded-xl border border-neutral-200 bg-white p-3">
      <p className="flex items-center gap-2 font-semibold"><ShieldCheck size={16} className="rb-pop text-positive" />Sample profile verified</p>
      <span aria-hidden className="rb-scan absolute inset-x-0 top-0 h-0.5 bg-sun" />
    </div>
    {["Government ID", "Proof of income", "Passport photo"].map((t, i) => <Row key={t} i={i + 1}><span>{t}</span><Check size={14} className="text-positive" /></Row>)}
  </>
);

const Offer = () => {
  const [state, setState] = useState("draft");
  const step = { draft: 0, sent: 1, withdrawn: 0 }[state];
  return (
    <>
      <Row className="!block"><p className="text-neutral-500">Offer on 3 Bed Duplex</p><p className="text-lg font-bold">₦80,000,000</p></Row>
      <Bar pct={step ? 50 : 4} />
      <p aria-live="polite" className="text-neutral-600">{{ draft: "Draft, not sent yet", sent: "Sent. Waiting for the seller", withdrawn: "Withdrawn" }[state]}</p>
      <button type="button" onClick={() => setState(step ? "withdrawn" : "sent")} className={`flex items-center gap-2 self-start rounded-full bg-brand px-4 py-2 font-semibold text-white ${press}`}><Send size={13} />{step ? "Withdraw offer" : "Send offer"}</button>
    </>
  );
};

const Escrow = () => {
  const [met, setMet] = useState([0]);
  const terms = ["Title verified", "Inspection passed", "Documents signed"];
  const all = met.length === terms.length;
  return (
    <>
      <p aria-live="polite" className="flex items-center gap-2 font-semibold">{all ? <Unlock size={14} className="rb-pop text-positive" /> : <Lock size={14} className="text-brand" />}{all ? "Conditions met: funds release" : "Deposit held in escrow"}</p>
      <Bar pct={(met.length / terms.length) * 100} className={all ? "bg-positive" : "bg-brand"} />
      {terms.map((t, i) => {
        const on = met.includes(i);
        return (
          <button key={t} type="button" aria-pressed={on} onClick={() => setMet(on ? met.filter((x) => x !== i) : [...met, i])} className={`flex w-full items-center justify-between rounded-xl border border-neutral-200 bg-white px-3 py-2 ${press}`}>
            {t}<span className={`grid size-4 place-items-center rounded-full border ${on ? "border-positive bg-positive text-white" : "border-neutral-300"}`}>{on && <Check size={10} />}</span>
          </button>
        );
      })}
    </>
  );
};

const CoOwn = () => {
  const [you, setYou] = useState(50);
  return (
    <>
      <div className="flex h-10 overflow-hidden rounded-xl text-white">
        <div className="grid place-items-center bg-brand font-semibold transition-[width]" style={{ width: `${you}%` }}>You {you}%</div>
        <div className="grid flex-1 place-items-center bg-sun font-semibold text-neutral-900">Ada {100 - you}%</div>
      </div>
      <label className="block rounded-xl border border-neutral-200 bg-white px-3 py-2">
        Your share
        <input type="range" min="20" max="80" step="5" value={you} onChange={(e) => setYou(+e.target.value)} className="mt-1 w-full cursor-pointer accent-brand" />
      </label>
      <p className="text-neutral-600">Set the shares, then agree the terms in-app.</p>
    </>
  );
};

const Legal = () => {
  const [asked, setAsked] = useState(false);
  return (
    <>
      <p className="rb-rise mr-8 rounded-2xl rounded-bl-sm bg-white px-3 py-2">Hello, how can I help with your deal?</p>
      {asked ? (
        <>
          <p className="rb-rise ml-8 rounded-2xl rounded-br-sm bg-brand px-3 py-2 text-white">Is this title safe to buy?</p>
          <p style={{ "--d": "600ms" }} className="rb-rise mr-8 rounded-2xl rounded-bl-sm bg-white px-3 py-2">Share the document and I will take a look.</p>
        </>
      ) : (
        <button type="button" onClick={() => setAsked(true)} className={`ml-auto flex items-center gap-2 rounded-full border border-brand bg-white px-4 py-2 font-semibold text-brand ${press}`}><Send size={13} />Ask about the title</button>
      )}
    </>
  );
};

const Rent = () => {
  const [paid, setPaid] = useState(false);
  return (
    <>
      <Row><span>Wallet</span><b>{paid ? "₦150,000" : "₦1,350,000"}</b></Row>
      <Row i={1}><span>Rent, 2 Bed Flat</span><b>₦1,200,000</b></Row>
      <button type="button" disabled={paid} onClick={() => setPaid(true)} className={`w-full rounded-full py-2 font-semibold text-white ${press} ${paid ? "!cursor-default bg-positive" : "bg-brand"}`}>{paid ? "Paid. Receipt saved" : "Pay rent"}</button>
    </>
  );
};

const Maintenance = () => {
  const [step, setStep] = useState(1);
  const stages = ["Reported", "Assigned", "In progress", "Fixed"];
  return (
    <>
      <p className="flex items-center gap-2 font-semibold"><Wrench size={14} className="text-brand" />Leaking kitchen tap</p>
      <Bar pct={((step + 1) / stages.length) * 100} className={step === 3 ? "bg-positive" : "bg-brand"} />
      <ol className="flex justify-between text-neutral-400">{stages.map((s, i) => <li key={s} className={i <= step ? "font-semibold text-neutral-900" : ""}>{s}</li>)}</ol>
      <button type="button" onClick={() => setStep((step + 1) % stages.length)} className={`self-start rounded-full border border-brand bg-white px-4 py-2 font-semibold text-brand ${press}`}>{step === 3 ? "Start again" : "Next update"}</button>
    </>
  );
};

const LandlordTools = () => (
  <>
    <p className="font-semibold">Cash flow, sample months</p>
    <div aria-hidden className="flex h-24 items-end gap-2 rounded-xl bg-white p-3">
      {[45, 62, 50, 78, 70, 95].map((h, i) => <span key={i} style={{ height: `${h}%`, "--d": `${i * 80}ms` }} className="rb-grow flex-1 rounded-t bg-brand" />)}
    </div>
    <Row i={2}><span>Lease ends, Flat 4</span><b className="text-danger">30 days</b></Row>
  </>
);

const AgentTools = () => (
  <>
    {[["Viewing, Saturday 11:00", "Booked"], ["Listing, Lekki Duplex", "Live"], ["Commission, Yaba sale", "Due"]].map(([t, s], i) => (
      <Row key={t} i={i}><span>{t}</span><span className="rounded-full bg-cream px-2 py-0.5 font-semibold text-brand">{s}</span></Row>
    ))}
  </>
);

const demos = {
  "Saved properties": Saved, Compare, "Listing alerts": Alerts,
  "Title and legal documents": Docs, "Inspections and tours": Tours, "Area safety": Area, "Verified identities": Identity,
  "Digital offers": Offer, Escrow, "Co-ownership": CoOwn, "Legal advice": Legal,
  "Rent and wallet": Rent, Maintenance, "Landlord tools": LandlordTools, "Agent tools": AgentTools,
};

const JourneyDemo = ({ name }) => {
  const Demo = demos[name];
  return <Demo />;
};

export default JourneyDemo;
