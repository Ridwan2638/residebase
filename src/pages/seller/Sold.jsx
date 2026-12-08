import { fmtDate } from "../../lib/tenant";
import { money, useMyListings } from "../../lib/seller";

const Sold = () => {
  const mine = useMyListings();
  const sold = (mine.data ?? []).filter((l) => l.status === "sold");
  return (
    <section className="rounded-xl bg-white p-5">
      <h1 className="text-base font-medium">Sold Properties Archive</h1><p className="mb-4 text-xs text-neutral-500">Reference past sale prices for future investments decision</p>
      {mine.data === null ? <p className="text-sm text-neutral-500">{mine.error || "Loading…"}</p> : sold.length === 0 ? <p className="text-sm text-neutral-500">Nothing sold yet.</p> : (
        <ul className="divide-y divide-neutral-100">{sold.map((l) => <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"><span><b className="text-sm font-medium">{l.property?.title}</b><br /><span className="text-neutral-500">{l.property?.address} · sold {fmtDate(l.acceptedOffer?.updatedAt ?? l.updatedAt)}</span></span><span className="text-right"><b className="text-sm">{money(l.acceptedOffer?.amount ?? l.askingPrice)}</b><br /><span className="text-neutral-500">asking {money(l.askingPrice)}</span></span></li>)}</ul>
      )}
    </section>
  );
};

export default Sold;
