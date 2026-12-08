import { Link } from "react-router";
import { Heart, Home } from "lucide-react";
import { naira } from "../lib/tenant";

const label = (t) => (t ? t.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase()) : "Property");

/** Rental listing card. Photos aren't wired yet, so a placeholder tile is used when there is none. */
const ListingCard = ({ property, saved, onToggleSave }) => (
  <article className="relative">
    <Link to={`/browse/${property.id}`} className="relative block aspect-square overflow-hidden rounded-2xl bg-gradient-to-br from-brand/20 to-brand/5">
      {property.photoUrl ? <img src={property.photoUrl} alt="" className="size-full object-cover" /> : <span className="grid size-full place-items-center text-brand/40"><Home size={40} /></span>}
      <span className="absolute left-2 top-2 rounded-full bg-white px-2 py-0.5 text-[10px] font-medium">Available Now</span>
    </Link>
    <button type="button" aria-label={saved ? "Remove from saved" : "Save"} aria-pressed={saved} onClick={() => onToggleSave(property)} className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-white/80">
      <Heart size={14} className={saved ? "fill-red-500 text-red-500" : "text-neutral-500"} />
    </button>
    <Link to={`/browse/${property.id}`} className="mt-2 block text-xs">
      <p className="font-semibold">{property.title}</p>
      <p className="font-bold text-brand">{naira(property.basePrice)}<span className="font-normal text-neutral-500">/year</span></p>
      <p className="text-neutral-500">{[property.lga, property.state].filter(Boolean).join(", ")} · {label(property.type)}</p>
    </Link>
  </article>
);

export default ListingCard;
