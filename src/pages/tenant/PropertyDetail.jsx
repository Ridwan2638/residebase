import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router";
import { Star, Home, Bell } from "lucide-react";
import { Card } from "../../components/ui";
import { api } from "../../lib/api";
import { useApi, naira } from "../../lib/tenant";

const PropertyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const prop = useApi(`/properties/${id}`);
  const units = useApi(`/properties/${id}/units`);
  const reviews = useApi(`/properties/${id}/reviews`);
  const photos = useApi(`/properties/${id}/photos`);
  const [unitId, setUnitId] = useState("");
  const [msg, setMsg] = useState("");

  const p = prop.data;
  if (!p) return <p className="p-6 text-sm text-neutral-500">{prop.error || "Loading…"}</p>;

  const available = (units.data ?? []).filter((u) => u.status === "available");
  const unit = available.find((u) => u.id === unitId) ?? available[0];
  const annual = unit ? Number(unit.rentAmount) * 12 : Number(p.basePrice);
  const agreement = Math.round((annual * Number(p.agreementFeePercent ?? 10)) / 100);
  const caution = Math.round((annual * Number(p.cautionFeePercent ?? 5)) / 100);
  const total = annual + agreement + caution;
  const revs = reviews.data?.reviews ?? [];
  const avg = reviews.data?.avgRating ? Number(reviews.data.avgRating) : null;
  const gallery = (photos.data ?? []).slice(0, 5);

  const alertMe = async () => {
    setMsg("");
    try { await api("/price-alerts", { method: "POST", body: { propertyId: p.id } }); setMsg("Price alert enabled. We'll notify you of price drops."); }
    catch (e) { setMsg(e.message); }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4">
      <div className="grid gap-3 desktop:grid-cols-[2fr_1fr]">
        <div className="grid aspect-video place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-brand/25 to-brand/5">
          {gallery[0] ? <img src={gallery[0].url} alt="" className="size-full object-cover" /> : <span className="text-brand/40"><Home size={56} /></span>}
        </div>
        <div className="hidden grid-cols-2 gap-3 desktop:grid">
          {[1, 2, 3, 4].map((i) => <div key={i} className="grid place-items-center overflow-hidden rounded-xl bg-brand/5">{gallery[i] ? <img src={gallery[i].url} alt="" className="size-full object-cover" /> : <Home size={20} className="text-brand/30" />}</div>)}
        </div>
      </div>

      <div className="grid items-start gap-6 desktop:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2"><h1 className="text-2xl font-semibold">{p.title}</h1><p className="text-2xl font-bold">{naira(annual)}<span className="text-sm font-normal text-neutral-500">/year</span></p></div>
            <p className="text-sm text-neutral-500">{[p.address, p.lga, p.state].filter(Boolean).join(", ")}</p>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
              {p.landlord?.isVerifiedByAdmin && <span className="rounded-full bg-green-50 px-2 py-0.5 text-green-700">Verified Landlord</span>}
              {unit && <span className="rounded-full bg-neutral-100 px-2 py-0.5">{unit.bathroomCount} Baths</span>}
              {unit && <span className="rounded-full bg-neutral-100 px-2 py-0.5">{unit.bedroomCount} Rooms</span>}
              {unit && <span className="rounded-full bg-neutral-100 px-2 py-0.5">Floor {unit.floor}</span>}
              {avg && <span className="flex items-center gap-1"><Star size={12} className="fill-amber-400 text-amber-400" />{avg.toFixed(1)} ({revs.length} reviews)</span>}
            </p>
          </div>

          {available.length > 1 && (
            <label className="block text-sm">Choose a unit
              <select value={unit?.id} onChange={(e) => setUnitId(e.target.value)} className="mt-2 block w-full rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm">
                {available.map((u) => <option key={u.id} value={u.id}>{u.unitName} · floor {u.floor} · {naira(Number(u.rentAmount) * 12)}/year</option>)}
              </select>
            </label>
          )}

          <section><h2 className="mb-2 text-base font-semibold">Amenities</h2>
            <ul className="flex flex-wrap gap-2">{(p.amenities ?? []).map((a) => <li key={a} className="rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs">{a}</li>)}</ul></section>

          <section><h2 className="mb-2 text-base font-semibold">Verified Resident Reviews</h2>
            {revs.length === 0 ? <p className="text-sm text-neutral-500">No reviews yet.</p> : (
              <ul className="grid gap-3 tablet:grid-cols-2">{revs.map((r) => (
                <li key={r.id} className="rounded-xl bg-white p-4 text-xs"><p className="flex items-center gap-1 font-medium"><Star size={12} className="fill-amber-400 text-amber-400" />{r.rating}.0 {r.tenant?.firstName ?? ""}</p><p className="mt-1 text-neutral-600">“{r.content}”</p></li>))}</ul>
            )}</section>

          <section><h2 className="mb-2 text-base font-semibold">Neighbourhood and walk score</h2>
            <div className="flex gap-3">
              {[["Walk score", p.walkScore], ["Transit score", p.transitScore]].map(([l, v]) => <div key={l} className="flex items-center gap-3 rounded-xl bg-white p-4"><span className="grid size-12 place-items-center rounded-lg bg-brand/10 text-lg font-bold text-brand">{v ?? "—"}</span><span className="text-xs text-neutral-500">{l}</span></div>)}
            </div></section>
        </div>

        <aside className="space-y-4 desktop:sticky desktop:top-20">
          <Card title="Total Cost Estimator">
            <ul className="space-y-2 text-sm">
              <li className="flex justify-between"><span className="text-neutral-500">Annual rent</span><span>{naira(annual)}</span></li>
              <li className="flex justify-between"><span className="text-neutral-500">Agreement ({p.agreementFeePercent ?? 10}%)</span><span>{naira(agreement)}</span></li>
              <li className="flex justify-between"><span className="text-neutral-500">Caution fee ({p.cautionFeePercent ?? 5}%)</span><span>{naira(caution)}</span></li>
              <li className="flex justify-between border-t border-neutral-100 pt-2 font-semibold"><span>Total Cost</span><span>{naira(total)}</span></li>
            </ul>
            <button type="button" onClick={() => navigate(`/apply/${p.id}${unit ? `?unit=${unit.id}` : ""}`)} className="mt-4 w-full rounded-full bg-brand py-3 text-sm font-semibold text-white">Apply Now</button>
          </Card>
          <div className="rounded-2xl bg-brand p-5 text-white">
            <p className="flex items-center gap-2 text-sm font-semibold"><Bell size={14} />Monitor Price Drops?</p>
            <p className="my-2 text-xs opacity-80">We'll notify you if the rent for this unit type decreases or if a similar unit becomes available.</p>
            <button type="button" onClick={alertMe} className="rounded-full bg-white px-4 py-1.5 text-[11px] font-semibold text-brand">ENABLE ALERTS</button>
            {msg && <p role="status" className="mt-2 text-xs">{msg}</p>}
          </div>
          <Link to="/browse" className="block text-center text-xs text-brand underline">Back to listings</Link>
        </aside>
      </div>
    </div>
  );
};

export default PropertyDetail;
