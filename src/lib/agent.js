import { useApi } from "./tenant";

/** Listings the agent works on = distinct properties among their assigned applications. */
export const useAgentListings = () => {
  const res = useApi("/applications/assigned?limit=100");
  const byProp = new Map();
  for (const a of res.data ?? []) {
    const row = byProp.get(a.propertyId) ?? { property: a.property, applications: [], units: new Set() };
    row.applications.push(a);
    if (a.unitId) row.units.add(a.unitId);
    byProp.set(a.propertyId, row);
  }
  return { ...res, assigned: res.data ?? [], listings: [...byProp.values()].map((r) => ({ ...r, units: r.units.size })) };
};
