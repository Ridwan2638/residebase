import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { Card } from "../components/ui";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { commonQuestions } from "../data/buyer";

const LegalAdvice = () => {
  const { user } = useAuth();
  const [convId, setConvId] = useState("");
  const [advisor, setAdvisor] = useState(null);
  const [messages, setMessages] = useState(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const listRef = useRef(null);

  const loadMessages = async (id) => {
    const r = await api(`/conversations/${id}`);
    setMessages(r.data.messages ?? []);
  };

  useEffect(() => {
    let cancelled = false;
    api("/conversations/legal-advisor")
      .then(async (r) => {
        if (cancelled) return;
        setConvId(r.data.conversationId);
        setAdvisor(r.data.advisor);
        const c = await api(`/conversations/${r.data.conversationId}`);
        if (!cancelled) setMessages(c.data.messages ?? []);
      })
      .catch((e) => { if (!cancelled) { setError(e.message); setMessages([]); } });
    return () => { cancelled = true; };
  }, []);

  // Poll for the advisor's replies.
  useEffect(() => {
    if (!convId) return;
    const t = setInterval(() => { loadMessages(convId).catch(() => {}); }, 8000);
    return () => clearInterval(t);
  }, [convId]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  const send = async (body) => {
    const t = body.trim();
    if (!t || !convId) return;
    setError("");
    setText("");
    try {
      await api(`/conversations/${convId}/messages`, { method: "POST", body: { content: t } });
      await loadMessages(convId);
    } catch (e) { setError(e.message); setText(t); }
  };

  return (
    <div className="space-y-3 font-inter">
      <h1 className="hidden text-lg font-medium desktop:block">Real Estate Legal Advisor</h1>
      <div className="grid items-start gap-4 desktop:grid-cols-[2fr_1fr]">
        <Card title="Chat with legal advisor">
          <div className="flex h-[28rem] flex-col rounded-xl bg-cream/60 p-4 desktop:h-[34rem]">
            <ul ref={listRef} className="flex-1 space-y-3 overflow-y-auto">
              {messages === null && <li className="text-xs text-neutral-500">Loading…</li>}
              {(messages ?? []).map((m) => ({ id: m.id, from: m.senderId === user?.id ? "me" : "advisor", text: m.content, name: m.sender?.firstName })).map((m) => (
                <li key={m.id} className={`flex items-start gap-2 ${m.from === "me" ? "flex-row-reverse" : ""}`}>
                  <span className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold text-white ${m.from === "me" ? "bg-green-800" : "bg-blue-900"}`}>
                    {(m.name ?? (m.from === "me" ? user?.firstName : advisor?.firstName) ?? "?")[0]}
                  </span>
                  <p className={`max-w-[70%] rounded-lg px-3 py-2 text-xs ${m.from === "me" ? "bg-green-800 text-white" : "bg-white text-neutral-600"}`}>{m.text}</p>
                </li>
              ))}
            </ul>
            {error && <p role="alert" className="mt-2 text-xs text-danger">{error}</p>}
            <form className="mt-4 flex gap-3" onSubmit={(e) => { e.preventDefault(); send(text); }}>
              <input
                value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message" aria-label="Message"
                className="min-w-0 flex-1 rounded-full border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-brand"
              />
              <button type="submit" aria-label="Send" className="grid size-12 shrink-0 place-items-center rounded-full bg-blue-900 text-white"><ArrowUp size={20} /></button>
            </form>
          </div>
        </Card>

        <Card title="Common Questions">
          <ul className="space-y-2">
            {commonQuestions.map((q) => (
              <li key={q}>
                <button onClick={() => send(q)} className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-left text-xs hover:bg-cream">{q}</button>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
};

export default LegalAdvice;
