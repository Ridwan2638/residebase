import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { Trash2 } from "lucide-react";
import { Card, Pill, Field, PrimaryButton } from "../components/ui";
import { api } from "../lib/api";

const CHANNELS = [
  { value: "email", label: "Email" },
  { value: "sms", label: "SMS" },
  { value: "push", label: "Push Notification" },
];

const naira = (n) => `₦${Number(n).toLocaleString("en-NG")}`;

const ago = (iso) => {
  const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins} min ago`;
  if (mins < 1440) return `${Math.round(mins / 60)} hour${mins >= 120 ? "s" : ""} ago`;
  return `${Math.round(mins / 1440)} day${mins >= 2880 ? "s" : ""} ago`;
};

// "Ikoyi, Lagos" -> { lga: "Ikoyi", state: "Lagos" };  "Lagos" -> { state: "Lagos" }
const parseLocation = (text) => {
  const parts = text.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) return {};
  if (parts.length === 1) return { state: parts[0] };
  return { lga: parts[0], state: parts[parts.length - 1] };
};

const alertTitle = (a) => {
  const place = [a.lga, a.state].filter(Boolean).join(", ") || "Anywhere";
  return a.titleType ? `${place}- ${a.titleType} only` : place;
};

const priceRange = (a) => {
  if (a.minPrice != null && a.maxPrice != null) return `${naira(a.minPrice)} - ${naira(a.maxPrice)}`;
  if (a.minPrice != null) return `From ${naira(a.minPrice)}`;
  if (a.maxPrice != null) return `Up to ${naira(a.maxPrice)}`;
  return "Any price";
};

const ListingAlerts = () => {
  const [alerts, setAlerts] = useState(null); // null = loading
  const [matches, setMatches] = useState(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [channels, setChannels] = useState(["email"]);
  const [form, setForm] = useState({ location: "", min: "", max: "", title: "" });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const num = (k) => (e) => setForm({ ...form, [k]: e.target.value.replace(/\D/g, "") });
  const toggle = (c) => setChannels(channels.includes(c) ? channels.filter((x) => x !== c) : [...channels, c]);

  const load = useCallback(async () => {
    try {
      const [a, m] = await Promise.all([api("/listing-alerts"), api("/listing-alerts/matches")]);
      return { alerts: a.data ?? [], matches: m.data ?? [] };
    } catch (e) {
      return { error: e.message };
    }
  }, []);

  const refresh = async () => {
    const r = await load();
    if (r.error) return setError(r.error);
    setAlerts(r.alerts);
    setMatches(r.matches);
  };

  useEffect(() => {
    let cancelled = false;
    load().then((r) => {
      if (cancelled) return;
      if (r.error) setError(r.error);
      setAlerts(r.alerts ?? []);
      setMatches(r.matches ?? []);
    });
    return () => { cancelled = true; };
  }, [load]);

  const save = async (e) => {
    e.preventDefault();
    setError(""); setSaved(false);
    const min = form.min ? Number(form.min) : undefined;
    const max = form.max ? Number(form.max) : undefined;
    if (min !== undefined && max !== undefined && min > max) return setError("Min price can't be higher than max price");
    if (channels.length === 0) return setError("Pick at least one alert channel");
    const body = { ...parseLocation(form.location), ...(min !== undefined && { minPrice: min }), ...(max !== undefined && { maxPrice: max }), ...(form.title.trim() && { titleType: form.title.trim() }), channels };
    setBusy(true);
    try {
      await api("/listing-alerts", { method: "POST", body });
      setForm({ location: "", min: "", max: "", title: "" });
      setSaved(true);
      await refresh();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const remove = async (id) => {
    setError("");
    try { await api(`/listing-alerts/${id}`, { method: "DELETE" }); await refresh(); }
    catch (err) { setError(err.message); }
  };

  return (
    <div className="grid items-start gap-4 font-inter desktop:grid-cols-2">
      <div className="space-y-4">
        <Card title={`Alert Matches (${matches?.length ?? 0})`}>
          {matches === null ? <p className="py-4 text-center text-sm text-neutral-500">Loading…</p>
            : matches.length === 0 ? <p className="py-4 text-center text-sm text-neutral-500">No matches yet.</p>
            : (
              <ul className="space-y-2">
                {matches.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-3 rounded-xl border border-gold bg-cream px-3 py-2">
                    <div className="text-sm">
                      <p>{m.title}</p>
                      <p><strong>{naira(m.basePrice)}</strong> <span className="text-xs text-neutral-500">{ago(m.createdAt)}</span></p>
                    </div>
                    <Link to="/offers"><Pill>Offer</Pill></Link>
                  </li>
                ))}
              </ul>
            )}
        </Card>

        <Card title="Configure Alerts">
          <form className="space-y-4" onSubmit={save}>
            <Field label="Location(s)" value={form.location} onChange={set("location")} placeholder="e.g. Ikoyi, Lagos" />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Min Price" inputMode="numeric" value={form.min} onChange={num("min")} />
              <Field label="Max Price" inputMode="numeric" value={form.max} onChange={num("max")} />
            </div>
            <Field label="Title Type" value={form.title} onChange={set("title")} placeholder="e.g. C of O" />
            <fieldset>
              <legend className="mb-2 text-sm">Alert Channels</legend>
              <div className="flex flex-wrap gap-2">
                {CHANNELS.map((c) => (
                  <button
                    type="button" key={c.value} aria-pressed={channels.includes(c.value)} onClick={() => toggle(c.value)}
                    className={`rounded-full border px-3 py-1 text-sm ${channels.includes(c.value) ? "border-gold bg-cream" : "border-transparent bg-neutral-100"}`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </fieldset>
            {error && <p role="alert" className="text-sm text-danger">{error}</p>}
            {saved && <p role="status" className="text-sm text-green-700">Alert saved.</p>}
            <div className="pt-4"><PrimaryButton type="submit" disabled={busy}>{busy ? "Saving…" : "Save Changes"}</PrimaryButton></div>
          </form>
        </Card>
      </div>

      <Card title="Active Alerts">
        {alerts === null ? <p className="py-4 text-center text-sm text-neutral-500">Loading…</p>
          : alerts.length === 0 ? <p className="py-4 text-center text-sm text-neutral-500">No active alerts. Set one up on the left.</p>
          : (
            <ul className="space-y-2">
              {alerts.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 rounded-xl border border-gold bg-cream px-3 py-2">
                  <div className="min-w-0 text-sm">
                    <p>{alertTitle(a)}</p>
                    <p className="text-neutral-600">{priceRange(a)}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Pill>{a.matchCount} new</Pill>
                    <button aria-label="Delete alert" onClick={() => remove(a.id)} className="text-neutral-500 hover:text-danger"><Trash2 size={14} /></button>
                  </div>
                </li>
              ))}
            </ul>
          )}
      </Card>
    </div>
  );
};

export default ListingAlerts;
