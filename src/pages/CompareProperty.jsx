import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { api } from "../lib/api";

const naira = (n) => `₦${Number(n).toLocaleString("en-NG")}`;
const label = (t) => (t ? t.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase()) : "—");
const dash = (v) => (v == null || v === "" ? "—" : v);

// Figma lists Title Type / Age / Flood Risk / Crime Rate; the API has none of those for a property,
// so the columns below use what it does have (see REVIEW.md).
const columns = [
  ["property", "Property", (p) => `${p.title}${p.lga ? `, ${p.lga}` : ""}`],
  ["price", "Price", (p) => naira(p.basePrice)],
  ["type", "Type", (p) => label(p.type)],
  ["size", "Size (sqm)", (p) => dash(p.totalAreaSqm)],
  ["walk", "Walk Score", (p) => dash(p.walkScore)],
  ["transit", "Transit Score", (p) => dash(p.transitScore)],
];
const mobileFields = columns.slice(1);

const CompareProperty = () => {
  const [all, setAll] = useState(null);
  const [picked, setPicked] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.all([api("/properties?limit=50", { auth: false }), api("/favourites?limit=50")])
      .then(([p, f]) => {
        if (cancelled) return;
        const props = p.data ?? [];
        setAll(props);
        const saved = (f.data ?? []).map((x) => x.propertyId).filter((id) => props.some((q) => q.id === id));
        setPicked((saved.length ? saved : props.map((q) => q.id)).slice(0, 3));
      })
      .catch((e) => { if (!cancelled) { setError(e.message); setAll([]); } });
    return () => { cancelled = true; };
  }, []);

  if (all === null) return <p className="font-inter text-sm text-neutral-500">Loading…</p>;

  const rows = picked.map((id) => all.find((p) => p.id === id)).filter(Boolean);
  const available = all.filter((p) => !picked.includes(p.id));

  return (
    <section className="font-inter">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="hidden text-lg font-medium desktop:block">Value Comparison</h2>
        <select
          aria-label="Add property to compare" value=""
          disabled={picked.length >= 5 || available.length === 0}
          onChange={(e) => e.target.value && setPicked([...picked, e.target.value])}
          className="w-full rounded border border-neutral-200 bg-white px-2 py-1.5 text-sm tablet:w-72"
        >
          <option value="">{picked.length >= 5 ? "Up to 5 properties" : "Add a property to compare"}</option>
          {available.map((p) => <option key={p.id} value={p.id}>{p.title} — {p.lga ?? p.state}</option>)}
        </select>
      </div>
      {error && <p role="alert" className="mb-3 text-sm text-danger">{error}</p>}
      {rows.length === 0 && <p className="text-sm text-neutral-500">Add properties to compare them side by side.</p>}

      {rows.length > 0 && (
        <>
          <div className="hidden overflow-x-auto rounded-xl border border-neutral-200 bg-white tablet:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-neutral-200 text-neutral-500">
                  {columns.map(([, h]) => <th key={h} className="px-5 py-3 font-medium">{h}</th>)}
                  <th className="w-10" />
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id} className="border-b border-neutral-100 last:border-0">
                    {columns.map(([k, , f]) => <td key={k} className="px-5 py-4">{f(p)}</td>)}
                    <td className="pr-3"><button type="button" aria-label={`Remove ${p.title}`} onClick={() => setPicked(picked.filter((x) => x !== p.id))} className="text-neutral-400"><X size={16} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-4 tablet:hidden">
            {rows.map((p) => (
              <article key={p.id} className="rounded-xl bg-white p-4">
                <h3 className="flex items-center justify-between border-b border-neutral-200 pb-3 text-sm font-medium">
                  {p.title}{p.lga ? `, ${p.lga}` : ""}
                  <button type="button" aria-label={`Remove ${p.title}`} onClick={() => setPicked(picked.filter((x) => x !== p.id))} className="text-neutral-400"><X size={16} /></button>
                </h3>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {mobileFields.map(([k, l, f]) => (
                    <div key={k} className="rounded-lg bg-surface p-2 text-center">
                      <p className="text-[11px] text-neutral-600">{l}</p>
                      <p className="text-sm font-semibold">{f(p)}</p>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default CompareProperty;
