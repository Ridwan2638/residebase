import { Link } from "react-router";
import { Home } from "lucide-react";
import { useAgentListings } from "../../lib/agent";

const Listings = () => {
  const { listings, data } = useAgentListings();
  return (
    <div className="space-y-4">
      <h1 className="text-sm font-medium">My Listings</h1>
      {data === null ? <p className="text-sm text-neutral-500">Loading…</p> : listings.length === 0 ? <p className="rounded-xl bg-white p-6 text-sm text-neutral-500">You aren't handling any listings yet. Take on an application to get started.</p> : (
        <div className="grid gap-4 tablet:grid-cols-2">{listings.map((l) => (
          <article key={l.property?.id} className="rounded-xl bg-white p-2">
            <div className="grid aspect-[16/7] place-items-center rounded-lg bg-gradient-to-br from-brand/25 to-brand/5 text-brand/40"><Home size={36} /></div>
            <div className="p-2"><h3 className="text-sm font-medium">{l.property?.title}</h3><p className="text-[11px] text-neutral-500">{[l.property?.address, l.property?.state].filter(Boolean).join(", ")}</p>
              <p className="my-2 text-[11px] text-neutral-500">{l.applications.length} application{l.applications.length === 1 ? "" : "s"} · {l.applications.filter((a) => a.status === "approved").length} approved</p>
              <div className="flex flex-wrap gap-2 text-[11px]"><Link to="/agent/analytics" className="rounded-md bg-brand px-3 py-1.5 text-white">Analytics</Link><Link to="/agent/appointments" className="rounded-md border border-neutral-300 px-3 py-1.5">Schedule</Link><Link to="/agent/documents" className="rounded-md border border-neutral-300 px-3 py-1.5">Agreement</Link></div></div>
          </article>))}</div>
      )}
    </div>
  );
};

export default Listings;
