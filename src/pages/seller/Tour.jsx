import { useState } from "react";
import { Home } from "lucide-react";
import { useApi } from "../../lib/tenant";
import { useMyListings } from "../../lib/seller";

const Tour = () => {
  const mine = useMyListings();
  const props = [...new Map((mine.data ?? []).map((l) => [l.propertyId, l.property])).values()];
  const [pick, setPick] = useState("");
  const [room, setRoom] = useState(0);
  const [copied, setCopied] = useState(false);
  const prop = props.find((p) => p.id === pick) ?? props[0];
  const photos = useApi(prop ? `/properties/${prop.id}/photos` : null).data ?? [];
  const cur = photos[room] ?? photos[0];
  const share = async () => { try { await navigator.clipboard.writeText(`${window.location.origin}/tours`); setCopied(true); } catch { setCopied(false); } };

  if (!mine.data) return <p className="text-sm text-neutral-500">{mine.error || "Loading…"}</p>;
  return (
    <div className="space-y-4">
      <div><h1 className="text-base font-medium">Virtual Tour</h1><p className="text-xs text-neutral-500">A room-by-room photo walkthrough buyers can preview. 360° capture isn't supported yet.</p></div>
      {props.length > 1 && <select aria-label="Property" value={prop?.id} onChange={(e) => { setPick(e.target.value); setRoom(0); }} className="rounded-md border border-neutral-200 bg-white px-2 py-1.5 text-xs">{props.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select>}
      <section className="rounded-xl bg-black p-4 text-white"><div className="mb-3 flex items-center justify-between text-xs"><span>Virtual Tour</span><span className="rounded-full border border-green-500 px-2 py-0.5 text-[10px] text-green-400">● Live preview</span></div>
        <div className="grid aspect-video place-items-center overflow-hidden rounded-lg bg-neutral-800">{cur ? <img src={cur.url} alt={cur.caption ?? "Room"} className="size-full object-cover" /> : <Home size={48} className="text-white/30" />}</div>
        <div className="mt-3 flex flex-wrap gap-2 text-[11px]">{photos.map((p, i) => <button key={p.id} type="button" onClick={() => setRoom(i)} className={`rounded-full border px-3 py-1 ${i === room ? "bg-white text-black" : "border-white/30"}`}>{p.caption || `Photo ${i + 1}`}</button>)}{photos.length === 0 && <span className="text-white/60">Upload photos in Media & Photo to build the tour.</span>}</div></section>
      <button type="button" onClick={share} className="rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white">{copied ? "Link copied" : "Share Tour Link"}</button>
    </div>
  );
};

export default Tour;
