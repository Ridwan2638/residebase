const PropertyCard = ({ title, location, image, onOffer, onTour, onRemove }) => (
  <article className="overflow-hidden rounded-2xl border border-neutral-200 bg-white font-inter">
    <div className="h-40 tablet:h-44 bg-green-600">
      {image && <img src={image} alt={title} className="h-full w-full object-cover" />}
    </div>
    <div className="px-3 pt-3">
      <h3 className="text-sm font-medium">{title}</h3>
      <p className="text-xs text-neutral-500">{location}</p>
    </div>
    <div className="flex gap-2 p-3 pt-4 text-xs">
      <button onClick={onOffer} className="rounded-full bg-black px-4 py-1.5 text-white">Offer</button>
      <button onClick={onTour} className="rounded-full border border-neutral-200 bg-neutral-100 px-4 py-1.5">Tour</button>
      <button onClick={onRemove} className="rounded-full border border-danger px-4 py-1.5 text-danger">Remove</button>
    </div>
  </article>
);

export default PropertyCard;
