import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { ArrowUp } from "lucide-react";
import { Card } from "../../components/ui";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { useApi } from "../../lib/tenant";

const COLORS = ["bg-blue-900", "bg-amber-800", "bg-red-600", "bg-green-600", "bg-purple-700"];
const timeOf = (iso) => (iso ? new Date(iso).toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" }) : "");

const Messages = () => {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const convs = useApi("/conversations?limit=50");
  const [activeId, setActiveId] = useState("");
  const [messages, setMessages] = useState(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const listRef = useRef(null);
  const started = useRef("");
  const to = params.get("to");

  // Deep link: /tenant/messages?to=<userId> opens (or starts) the chat with that user.
  useEffect(() => {
    if (!to || started.current === to) return; // StrictMode runs effects twice in dev; don't start two chats
    started.current = to;
    api("/conversations", { method: "POST", body: { recipientId: to } })
      .then((r) => { setActiveId(r.data.id); setParams({}, { replace: true }); convs.reload(); })
      .catch((e) => setError(e.message));
    // eslint-disable-next-line
  }, [to]);

  const list = convs.data ?? [];
  const current = activeId || list[0]?.id || "";
  const active = list.find((c) => c.id === current);
  const other = (c) => c?.participants?.find((p) => p.userId !== user?.id)?.user;

  useEffect(() => {
    if (!current) return;
    let cancelled = false;
    const load = () => api(`/conversations/${current}`).then((r) => { if (!cancelled) setMessages(r.data.messages ?? []); }).catch(() => {});
    load();
    api(`/conversations/${current}/read`, { method: "POST" }).catch(() => {});
    const t = setInterval(load, 8000);
    return () => { cancelled = true; clearInterval(t); };
  }, [current]);

  useEffect(() => { const el = listRef.current; if (el) el.scrollTop = el.scrollHeight; }, [messages]);

  const send = async (e) => {
    e.preventDefault();
    const t = text.trim();
    if (!t || !current) return;
    setError(""); setText("");
    try {
      await api(`/conversations/${current}/messages`, { method: "POST", body: { content: t } });
      setMessages((await api(`/conversations/${current}`)).data.messages ?? []);
      convs.reload();
    } catch (err) { setError(err.message); setText(t); }
  };

  const name = (u) => (u ? `${u.firstName} ${u.lastName}` : "Unknown");

  return (
    <div className="grid grid-cols-1 items-start gap-4 desktop:grid-cols-[1fr_1.4fr]">
      <Card title="All Messages">
        {convs.data === null ? <p className="text-sm text-neutral-500">{convs.error || "Loading…"}</p> : list.length === 0 ? <p className="text-sm text-neutral-500">No conversations yet. Message your agent from the Lease page.</p> : (
          <ul className="divide-y divide-neutral-100">{list.map((c, i) => (
            <li key={c.id}><button type="button" onClick={() => { setMessages(null); setActiveId(c.id); }} className={`flex w-full items-center gap-3 py-3 text-left ${c.id === current ? "bg-surface" : ""}`}>
              <span className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold text-white ${COLORS[i % COLORS.length]}`}>{other(c)?.firstName?.[0] ?? "?"}</span>
              <span className="min-w-0 flex-1"><span className="block text-sm font-medium">{name(other(c))}</span><span className="block truncate text-xs text-neutral-500">{c.lastMessage?.content ?? "No messages yet"}</span></span>
              <span className="text-[11px] text-neutral-500">{timeOf(c.lastMessage?.sentAt)}</span>
            </button></li>))}</ul>
        )}
      </Card>

      <Card title={active ? `Message ${name(other(active))}` : "Messages"}>
        <div className="flex h-[28rem] flex-col rounded-xl bg-cream p-4">
          <ul ref={listRef} className="flex-1 space-y-3 overflow-y-auto">
            {messages === null && current && <li className="text-xs text-neutral-500">Loading…</li>}
            {(messages ?? []).map((m) => {
              const mine = m.senderId === user?.id;
              return (
                <li key={m.id} className={`flex items-start gap-2 ${mine ? "flex-row-reverse" : ""}`}>
                  <span className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold text-white ${mine ? "bg-green-800" : "bg-blue-900"}`}>{(m.sender?.firstName ?? "?")[0]}</span>
                  <p className={`max-w-[70%] rounded-lg px-3 py-2 text-xs ${mine ? "bg-green-800 text-white" : "bg-white text-neutral-700"}`}>{m.content}</p>
                </li>);
            })}
          </ul>
          {error && <p role="alert" className="mt-2 text-xs text-danger">{error}</p>}
          <form onSubmit={send} className="mt-3 flex gap-3">
            <input aria-label="Message" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message" disabled={!current} className="min-w-0 flex-1 rounded-full border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-brand" />
            <button type="submit" aria-label="Send" disabled={!current} className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-white disabled:opacity-50"><ArrowUp size={18} /></button>
          </form>
        </div>
      </Card>
    </div>
  );
};

export default Messages;
