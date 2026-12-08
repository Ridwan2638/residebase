import { useState } from "react";
import { downloadText } from "../../lib/tenant";
import { money, useMyListings, useReceivedOffers, SELLER_FEES } from "../../lib/seller";

const NetProceeds = () => {
  const mine = useMyListings().data ?? [];
  const best = Math.max(0, ...useReceivedOffers().offers.filter((o) => ["pending", "countered"].includes(o.status)).map((o) => Number(o.offerAmount)));
  const [price, setPrice] = useState("");
  const [pct, setPct] = useState(SELLER_FEES);
  const base = Number(price) || best || Number(mine.find((l) => l.status !== "withdrawn")?.askingPrice ?? 0);
  const rows = [["Agent Commission", "agent"], ["Legal Fee", "legal"], ["Capital Gains Tax", "tax"]].map(([label, k]) => [label, k, Math.round((base * pct[k]) / 100)]);
  const total = rows.reduce((t, r) => t + r[2], 0);
  const net = base - total;

  const download = () => downloadText("net-proceeds-estimate.txt", [`Net proceeds estimate`, ``, `Sale price: ${money(base)}`, ...rows.map(([l, k, v]) => `${l} (${pct[k]}%): -${money(v)}`), `Total deductions: ${money(total)}`, `Net in hand: ${money(net)}`, ``, `Fee percentages are your own estimates, not tax advice.`].join("\n"), "text/plain");

  return (
    <div className="space-y-4">
      <div><h1 className="text-base font-medium">Net Proceeds Estimate</h1><p className="text-xs text-neutral-500">Drag sliders to model different scenarios.</p></div>
      <div className="grid items-start gap-4 desktop:grid-cols-[1.6fr_1fr]">
        <section className="rounded-xl bg-white p-5"><h2 className="mb-3 text-sm font-medium">Proceeds Breakdown</h2>
          <label className="block text-xs">Sales Price (₦)<input inputMode="numeric" value={price} placeholder={String(base)} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))} className="mt-1 block w-full rounded-lg border border-neutral-200 bg-cream px-3 py-2.5 text-sm outline-none focus:border-brand" /></label>
          <p className="mt-1 text-[11px] text-neutral-500">Defaults to your best open offer, or your asking price.</p>
          {rows.map(([label, k]) => <label key={k} className="mt-4 block text-xs"><span className="flex justify-between"><span>{label}</span><span>{pct[k]}%</span></span><input type="range" min={0} max={30} value={pct[k]} onChange={(e) => setPct({ ...pct, [k]: Number(e.target.value) })} className="mt-1 w-full accent-black" /></label>)}
          <ul className="mt-5 space-y-1.5 border-t border-neutral-100 pt-4 text-xs"><li className="flex justify-between"><span>Sales Price</span><span>{money(base)}</span></li>{rows.map(([l, , v]) => <li key={l} className="flex justify-between"><span>{l}</span><span className="text-red-600">-{money(v)}</span></li>)}<li className="flex justify-between pt-2 text-base font-semibold"><span>Net In Hand</span><span>{money(net)}</span></li></ul></section>
        <section className="rounded-xl bg-white p-5"><h2 className="mb-2 text-sm font-medium">Summary</h2><p className="text-3xl font-semibold">{money(net)}</p><p className="mb-4 text-xs text-neutral-500">Net in hand after all deductions.</p><button type="button" onClick={download} className="w-full rounded-lg bg-brand py-2.5 text-xs font-semibold text-white">Download Report</button></section>
      </div>
    </div>
  );
};

export default NetProceeds;
