import { Link } from "react-router";
import { FilePlus, Handshake, FileText, MessageSquare } from "lucide-react";
import { fmtDate } from "../../lib/tenant";
import { fullName } from "../../lib/people";
import { money, useMyListings, useReceivedOffers, SELLER_FEES } from "../../lib/seller";

const Stat = ({ label, value, sub, subClass = "text-neutral-500" }) => <div className="rounded-xl bg-white p-4"><p className="text-xs text-neutral-500">{label}</p><p className="mt-1 text-2xl font-semibold">{value}</p><p className={`mt-1 text-[11px] ${subClass}`}>{sub}</p></div>;

const Overview = () => {
  const mine = useMyListings();
  const listings = mine.data ?? [];
  const live = listings.filter((l) => ["active", "under_offer"].includes(l.status));
  const offers = useReceivedOffers().offers.filter((o) => ["pending", "countered"].includes(o.status)).sort((a, b) => Number(b.offerAmount) - Number(a.offerAmount));
  const best = offers[0];
  const days = live.length ? Math.max(...live.map((l) => Math.floor((new Date().getTime() - new Date(l.createdAt).getTime()) / 864e5))) : 0;
  const gross = best ? Number(best.offerAmount) : 0;
  const fees = [["Agent commission", SELLER_FEES.agent], ["Legal fee", SELLER_FEES.legal], ["Capital gains tax", SELLER_FEES.tax]];
  const net = gross - fees.reduce((t, [, p]) => t + (gross * p) / 100, 0);
  if (!mine.data) return <p className="text-sm text-neutral-500">{mine.error || "Loading…"}</p>;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 desktop:grid-cols-4">
        <Stat label="Live Listings" value={live.length} sub={`${listings.length} in total`} subClass="text-green-700" />
        <Stat label="Active Offers" value={offers.length} sub={best ? `Best ${money(best.offerAmount)}` : "No offers yet"} />
        <Stat label="Sold" value={listings.filter((l) => l.status === "sold").length} sub="Closed sales" />
        <Stat label="Days Listed" value={days} sub="Oldest live listing" />
      </div>
      <div className="grid items-start gap-4 desktop:grid-cols-[1.4fr_1fr_1fr]">
        <div className="min-w-0 space-y-4">
          <section className="rounded-xl bg-white p-5"><h2 className="mb-3 text-base font-medium">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3 text-xs">{[[FilePlus, "List New Property", "Create a sale listing", "/seller/listings"], [Handshake, "Review Offers", "Accept, counter or reject", "/seller/offers"], [FileText, "Review Documents", "Ownership paperwork", "/seller/documents"], [MessageSquare, "Message Buyers", "Secure chat", "/seller/messages"]].map(([Icon, t, s, to]) => <Link key={t} to={to} className="rounded-lg border border-neutral-200 p-3"><Icon size={16} className="mb-2" /><p className="font-medium">{t}</p><p className="text-neutral-500">{s}</p></Link>)}</div></section>
          <section className="rounded-xl bg-white p-5"><h2 className="mb-3 text-base font-medium">Recent Activity</h2>
            {offers.length === 0 ? <p className="text-sm text-neutral-500">No offers received yet.</p> : <ul className="space-y-3 text-xs">{offers.slice(0, 5).map((o) => <li key={o.id}><p><b className="text-green-700">Offer</b> New offer from {fullName(o.buyer)}</p><p className="text-neutral-600">{o.listing?.property?.title} · {money(o.offerAmount)}</p><p className="text-[10px] text-neutral-400">{fmtDate(o.createdAt)}</p></li>)}</ul>}</section>
        </div>
        <section className="min-w-0 rounded-xl bg-white p-5"><h2 className="mb-3 text-base font-medium">Latest Offers</h2>
          {!best ? <p className="text-sm text-neutral-500">Nothing yet.</p> : (<><p className="text-sm font-medium">{fullName(best.buyer)}</p><p className="text-[11px] text-neutral-500">{best.listing?.property?.title} · {best.offerType ?? "Offer"}</p><p className="my-2 text-2xl font-semibold">{money(best.offerAmount)}</p><p className="text-[11px] text-neutral-500">{best.depositAmount ? `Deposit ${money(best.depositAmount)}` : ""}</p>
            <Link to="/seller/offers" className="mt-3 block rounded-lg bg-brand py-2 text-center text-xs font-semibold text-white">View Offer</Link></>)}</section>
        <section className="min-w-0 rounded-xl bg-white p-5"><h2 className="mb-2 text-base font-medium">Estimated Net Proceeds</h2>
          <p className="text-2xl font-semibold">{money(Math.round(net))}</p><p className="mb-3 text-[11px] text-neutral-500">From best offer of {money(gross)}</p>
          <ul className="space-y-1 text-[11px]">{fees.map(([l, p]) => <li key={l} className="flex justify-between"><span className="text-neutral-500">{l} ({p}%)</span><span className="text-red-600">-{money(Math.round((gross * p) / 100))}</span></li>)}</ul>
          <Link to="/seller/net-proceeds" className="mt-3 block rounded-lg border border-neutral-300 py-2 text-center text-xs">View Full Breakdown</Link></section>
      </div>
    </div>
  );
};

export default Overview;
