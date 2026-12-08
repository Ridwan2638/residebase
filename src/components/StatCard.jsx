const StatCard = ({ label, value, note, positive }) => (
  <div className="rounded-xl bg-white p-3 tablet:p-5 font-inter">
    <p className="text-xs tablet:text-sm text-neutral-500">{label}</p>
    <p className="my-2 tablet:my-3 text-2xl tablet:text-3xl font-semibold">{value}</p>
    <p className={`text-xs tablet:text-sm font-semibold ${positive ? "text-positive" : "text-neutral-500"}`}>{note}</p>
  </div>
);

export default StatCard;
