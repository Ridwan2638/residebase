import { useEffect, useState } from "react";
import { Card, Field, PrimaryButton } from "../components/ui";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";

const naira = (n) => `₦${Number(n).toLocaleString("en-NG")}`;
const COLORS = ["#0a9a1f", "#0b6fb8", "#e3000f", "#e500b8", "#8f5800", "#5b21b6"];
const selectCls = "mt-2 block w-full rounded-lg border border-neutral-200 bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand";

const CoOwnership = () => {
  const { user } = useAuth();
  const [groups, setGroups] = useState(null);
  const [groupId, setGroupId] = useState("");
  const [members, setMembers] = useState([]);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [member, setMember] = useState({ email: "", percent: "", contribution: "" });
  const [draft, setDraft] = useState({}); // edits keyed by group id
  const stored = groups?.find((g) => g.id === groupId)?.agreement ?? {};
  const agreement = { structure: "", exit: "", management: "", ...stored, ...draft[groupId] };
  const setAgreement = (next) => setDraft({ ...draft, [groupId]: next });
  const [saved, setSaved] = useState(false);
  const [listings, setListings] = useState([]);
  const [create, setCreate] = useState({ listingId: "", name: "", maxMembers: "4", percent: "25", contribution: "" });
  const [busy, setBusy] = useState(false);

  const group = groups?.find((g) => g.id === groupId);

  const loadGroups = async (select) => {
    const r = await api("/co-ownership?limit=50");
    const list = r.data ?? [];
    setGroups(list);
    setGroupId(select ?? list[0]?.id ?? "");
    return list;
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([api("/co-ownership?limit=50"), api("/sale-listings?limit=50", { auth: false })])
      .then(([g, l]) => {
        if (cancelled) return;
        const list = g.data ?? [];
        setGroups(list);
        setGroupId(list[0]?.id ?? "");
        setListings(l.data ?? []);
      })
      .catch((e) => { if (!cancelled) { setError(e.message); setGroups([]); } });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!groupId) return;
    let cancelled = false;
    api(`/co-ownership/${groupId}/members`)
      .then((r) => { if (!cancelled) setMembers((r.data ?? []).filter((m) => m.status !== "exited")); })
      .catch((e) => { if (!cancelled) setError(e.message); });
    return () => { cancelled = true; };
  }, [groupId]);

  const reloadMembers = async () => {
    const r = await api(`/co-ownership/${groupId}/members`);
    setMembers((r.data ?? []).filter((m) => m.status !== "exited"));
  };

  const addMember = async (e) => {
    e.preventDefault();
    setError("");
    if (!member.email.trim()) return setError("Enter the member's email");
    if (!Number(member.percent)) return setError("Enter an ownership percentage");
    setBusy(true);
    try {
      await api(`/co-ownership/${groupId}/members`, { method: "POST", body: { email: member.email.trim(), ownershipPercent: Number(member.percent), contribution: Number(member.contribution || 0) } });
      setMember({ email: "", percent: "", contribution: "" });
      setAdding(false);
      await reloadMembers();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const saveAgreement = async (e) => {
    e.preventDefault();
    setError(""); setSaved(false);
    setBusy(true);
    try {
      await api(`/co-ownership/${groupId}/agreement`, { method: "PATCH", body: agreement });
      await loadGroups(groupId);
      setDraft({ ...draft, [groupId]: undefined });
      setSaved(true);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const createGroup = async (e) => {
    e.preventDefault();
    setError("");
    const listing = listings.find((l) => l.id === create.listingId);
    if (!listing) return setError("Select a property");
    if (!create.name.trim()) return setError("Give the group a name");
    if (!Number(create.percent) || Number(create.percent) > 100) return setError("Ownership share must be between 1 and 100");
    setBusy(true);
    try {
      const r = await api("/co-ownership", {
        method: "POST",
        body: { propertyId: listing.propertyId, name: create.name.trim(), maxMembers: Number(create.maxMembers) || 2, totalPrice: Number(listing.askingPrice), ownershipPercent: Number(create.percent), contribution: Number(create.contribution || 0) },
      });
      await loadGroups(r.data.id);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  if (groups === null) return <p className="font-inter text-sm text-neutral-500">Loading…</p>;

  if (groups.length === 0) return (
    <div className="font-inter desktop:max-w-xl">
      <Card title="Start a Co-Ownership Group">
        <form className="space-y-4" onSubmit={createGroup}>
          <label className="block text-sm">Property
            <select value={create.listingId} onChange={(e) => setCreate({ ...create, listingId: e.target.value })} className={selectCls}>
              <option value="">Choose a property for sale</option>
              {listings.map((l) => <option key={l.id} value={l.id}>{l.property?.title} — {naira(l.askingPrice)}</option>)}
            </select>
          </label>
          <Field label="Group Name" value={create.name} onChange={(e) => setCreate({ ...create, name: e.target.value })} />
          <div className="grid grid-cols-3 gap-3">
            <Field label="Max Members" inputMode="numeric" value={create.maxMembers} onChange={(e) => setCreate({ ...create, maxMembers: e.target.value.replace(/\D/g, "") })} />
            <Field label="Your Share %" inputMode="numeric" value={create.percent} onChange={(e) => setCreate({ ...create, percent: e.target.value.replace(/\D/g, "") })} />
            <Field label="Your Contribution" inputMode="numeric" value={create.contribution} onChange={(e) => setCreate({ ...create, contribution: e.target.value.replace(/\D/g, "") })} />
          </div>
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          <PrimaryButton type="submit" disabled={busy}>{busy ? "Creating…" : "Create Group"}</PrimaryButton>
        </form>
      </Card>
    </div>
  );

  const total = Number(group?.totalPrice ?? 0);
  const rows = members.map((m, i) => ({
    id: m.id,
    name: `${m.user?.firstName ?? ""} ${m.user?.lastName ?? ""}`.trim() + (m.userId === user?.id ? " (You)" : ""),
    paid: Number(m.contribution),
    share: Number(m.ownershipPercent),
    confirmed: m.status === "active",
    color: COLORS[i % COLORS.length],
  }));
  const allocated = rows.reduce((t, r) => t + r.share, 0);
  const full = members.length >= (group?.maxMembers ?? 0);

  return (
    <div className="flex flex-col gap-4 font-inter desktop:grid desktop:grid-cols-2 desktop:items-start">
      <div className="contents desktop:block desktop:space-y-4">
        <div className="order-1">
          <Card
            title="Group Members"
            action={<button type="button" disabled={full} onClick={() => setAdding(!adding)} className="rounded-lg bg-brand px-3 py-1.5 text-[11px] font-medium text-white disabled:opacity-50">Add member</button>}
          >
            {groups.length > 1 && (
              <select aria-label="Group" value={groupId} onChange={(e) => { setMembers([]); setGroupId(e.target.value); }} className={`${selectCls} mb-3`}>
                {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            )}
            {adding && (
              <form onSubmit={addMember} className="mb-3 space-y-3 rounded-xl border border-gold bg-cream p-3">
                <Field label="Member email" type="email" value={member.email} onChange={(e) => setMember({ ...member, email: e.target.value })} />
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Share %" inputMode="numeric" value={member.percent} onChange={(e) => setMember({ ...member, percent: e.target.value.replace(/\D/g, "") })} />
                  <Field label="Contribution" inputMode="numeric" value={member.contribution} onChange={(e) => setMember({ ...member, contribution: e.target.value.replace(/\D/g, "") })} />
                </div>
                <PrimaryButton type="submit" disabled={busy}>{busy ? "Adding…" : "Send invite"}</PrimaryButton>
              </form>
            )}
            {error && <p role="alert" className="mb-2 text-sm text-danger">{error}</p>}
            <ul className="divide-y divide-neutral-100">
              {rows.map((m) => (
                <li key={m.id} className="flex items-center gap-3 py-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full font-semibold text-white" style={{ background: m.color }}>{m.name[0]}</span>
                  <div className="flex-1 text-sm">
                    <p>{m.name}</p>
                    <p className="text-xs text-neutral-500">{naira(m.paid)} . Paid</p>
                  </div>
                  <span className={`text-sm ${m.confirmed ? "text-green-700" : "text-amber-600"}`}>{m.share}% {m.confirmed ? "Confirmed" : "Invited"}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="order-2">
          <Card title="Co- Ownership Agreement">
            <form className="space-y-4" onSubmit={saveAgreement}>
              <Field label="Ownership Structure" value={agreement.structure} onChange={(e) => { setSaved(false); setAgreement({ ...agreement, structure: e.target.value }); }} />
              <Field label="Exit Strategy" value={agreement.exit} onChange={(e) => setAgreement({ ...agreement, exit: e.target.value })} />
              <Field label="Property Management" value={agreement.management} onChange={(e) => setAgreement({ ...agreement, management: e.target.value })} />
              {saved && <p className="text-sm text-positive">Agreement saved.</p>}
              <div className="pt-6"><PrimaryButton type="submit" disabled={busy}>Generate Co- Ownership Agreement</PrimaryButton></div>
            </form>
          </Card>
        </div>
      </div>

      <div className="order-3">
        <Card title="Contribution Overview">
          <p className="text-3xl font-bold">{naira(total)}</p>
          <p className="mb-4 text-sm">Total property value, split across {rows.length} member{rows.length === 1 ? "" : "s"}</p>
          <div className="flex h-1.5 overflow-hidden rounded bg-neutral-200">
            {rows.map((m) => <div key={m.id} style={{ width: `${m.share}%`, background: m.color }} />)}
          </div>
          {allocated !== 100 && <p className="mt-2 text-xs text-amber-600">{allocated}% of ownership allocated</p>}
          <ul className="mt-4 space-y-1.5 text-sm">
            {rows.map((m) => (
              <li key={m.id} className="flex items-center gap-2">
                <span className="size-3 rounded-full" style={{ background: m.color }} />
                {m.name.replace(" (You)", "")} -{m.share}%-{naira((total * m.share) / 100)}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
};

export default CoOwnership;
