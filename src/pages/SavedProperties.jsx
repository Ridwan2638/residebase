import { useEffect, useState } from "react";
import StatCard from "../components/StatCard";
import PropertyCard from "../components/PropertyCard";
import { api } from "../lib/api";
import { stats as placeholderStats } from "../data/buyer";

const SavedProperties = () => {
  const [items, setItems] = useState(null); // null = loading
  const [available, setAvailable] = useState(null);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api("/favourites?limit=50")
      .then(({ data, meta }) => { if (!cancelled) { setItems(data ?? []); setTotal(meta?.total ?? data?.length ?? 0); } })
      .catch((e) => { if (!cancelled) { setError(e.message); setItems([]); } });
    api("/properties?limit=1", { auth: false })
      .then(({ meta }) => { if (!cancelled && meta) setAvailable(meta.total); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const remove = async (propertyId) => {
    const prev = items;
    setItems(items.filter((f) => f.propertyId !== propertyId));
    setTotal((t) => t - 1);
    try { await api(`/favourites/${propertyId}`, { method: "DELETE" }); }
    catch (e) { setItems(prev); setTotal((t) => t + 1); setError(e.message); }
  };

  const [listing, favourites, ...rest] = placeholderStats;
  const stats = [
    { ...listing, value: available ?? "—", note: "Across Nigeria" },
    { ...favourites, value: items ? total : "—", note: "Saved by you" },
    ...rest,
  ];

  return (
    <>
      <section className="grid grid-cols-2 gap-3 desktop:grid-cols-4 desktop:gap-4">
        {stats.map((s) => <StatCard key={s.label} {...s} />)}
      </section>

      <section className="rounded-xl bg-white p-4 tablet:p-5">
        <h2 className="mb-4 border-b border-neutral-200 pb-3 text-lg font-medium">Saved Properties</h2>
        {error && <p role="alert" className="mb-3 text-sm text-danger">{error}</p>}
        {items === null ? (
          <p className="py-10 text-center text-sm text-neutral-500">Loading…</p>
        ) : items.length === 0 ? (
          <p className="py-10 text-center text-sm text-neutral-500">No saved properties yet.</p>
        ) : (
          <div className="grid gap-4 tablet:grid-cols-2">
            {items.map((f) => (
              <PropertyCard
                key={f.id}
                title={f.property.title}
                location={[f.property.address, f.property.state].filter(Boolean).join(", ")}
                onRemove={() => remove(f.propertyId)}
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
};

export default SavedProperties;
