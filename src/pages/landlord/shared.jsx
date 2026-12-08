export const Avatar = ({ name = "?" }) => <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-xs font-semibold text-white">{name[0]?.toUpperCase()}</span>;
