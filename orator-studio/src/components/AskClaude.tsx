"use client";
/**
 * Ask AI (product owner, November 30, 2026: "a front door to query AI…
 * a button toward the top with the AI star… open an AI session where I can
 * just chat and ask questions"). The ✦ button in the top bar opens a chat in
 * a drawer, over whatever you were doing.
 *
 * - Inside a presentation, "Use this presentation" (on by default there)
 *   gives Claude its title, purpose, audience and outline.
 * - Answers stream in; each can go on to Find evidence, be added to the
 *   outline (inside a presentation), or be asked again of a stronger model.
 * - Your last 20 chats are kept, private to you (0023).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Drawer } from "./Drawer";
import { Spinner } from "./Working";
import { knowledge } from "@/knowledge/client";
import type { Chat, ChatMessage } from "@/knowledge/types";
import { chatTitle, splitFollowUps } from "@/ai/chat";
import { ordered } from "@/build/outline";
import { pageType } from "@/build/pageTypes";

const KEEP = 20;
/** An answer's first sentence, without list marks or bold: a starting intent for a Plan item. */
const firstSentence = (t: string) => (t.replace(/\*\*/g, "").replace(/^\s*([-*•]|\d+[.)])\s+/gm, "").match(/[^.!?\n]+[.!?]?/)?.[0] ?? "").trim();
const Ctx = createContext<{ open: () => void } | null>(null);
export const useAskClaude = () => useContext(Ctx);

/** The presentation a screen belongs to, from its address (/build/p/<id>…, /decks/pages-<id>/…). */
function presentationOf(path: string): string | null {
  const m = path.match(/^\/build\/p\/([0-9a-f-]{36})/i) ?? path.match(/^\/decks\/pages-([0-9a-f-]{36})/i);
  return m ? m[1] : null;
}

/** The presentation in words, for Claude. */
async function describe(pid: string): Promise<{ title: string; text: string } | null> {
  const k = knowledge();
  const [p] = await k.db.select("presentations", { id: pid });
  if (!p) return null;
  const o = await k.outlineOf(pid).catch(() => null);
  const lines = [`Title: ${p.title}`, p.purpose && `Purpose: ${p.purpose}`, p.audience && `Audience: ${p.audience}`, p.minutes && `Length: ${p.minutes} minutes`];
  if (o && o.sections.length) {
    lines.push("Outline:");
    for (const { section, items } of ordered(o)) {
      lines.push(`- ${section.title || "Untitled section"}`);
      for (const i of items) lines.push(`  - [${pageType(i.page_type).name}] ${i.label || `(not written yet; for: ${i.intent})`}`);
    }
  }
  return { title: p.title, text: lines.filter(Boolean).join("\n").slice(0, 8000) };
}

/** Claude's answer, lightly formatted: paragraphs, lists, bold, headings. */
function Answer({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  const inline = (s: string, key: number) => (
    <span key={key}>
      {s.split(/(\*\*[^*]+\*\*)/g).map((part, i) => (/^\*\*[^*]+\*\*$/.test(part) ? <strong key={i}>{part.slice(2, -2)}</strong> : part))}
    </span>
  );
  return (
    <>
      {blocks.map((b, i) => {
        const lines = b.split("\n").filter((l) => l.trim());
        if (lines.length && lines.every((l) => /^\s*([-*•]|\d+[.)])\s+/.test(l))) {
          const Tag = /^\s*\d/.test(lines[0]) ? "ol" : "ul";
          return <Tag key={i}>{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\s*([-*•]|\d+[.)])\s+/, ""), j)}</li>)}</Tag>;
        }
        if (/^#{1,4}\s/.test(b)) return <p key={i}><strong>{b.replace(/^#{1,4}\s+/, "")}</strong></p>;
        return <p key={i}>{lines.map((l, j) => <span key={j}>{j > 0 && <br />}{inline(l, j)}</span>)}</p>;
      })}
    </>
  );
}

export function AskClaudeProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const value = useMemo(() => ({ open: () => setOpen(true) }), []);
  return (
    <Ctx.Provider value={value}>
      {children}
      {open && <ChatDrawer onClose={() => setOpen(false)} />}
    </Ctx.Provider>
  );
}

/** The ✦ button for the top bar. */
export function AskClaudeButton() {
  const ask = useAskClaude();
  if (!ask) return null;
  return (
    <button className="ask-claude" onClick={ask.open} title="Ask AI anything: a chat over whatever you're doing" aria-haspopup="dialog">
      <span aria-hidden="true">✦</span> Ask AI
    </button>
  );
}

function ChatDrawer({ onClose }: { onClose: () => void }) {
  const k = knowledge();
  const router = useRouter();
  const pid = presentationOf(usePathname() ?? "");
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [recent, setRecent] = useState<Chat[]>([]);
  const [showRecent, setShowRecent] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [usePres, setUsePres] = useState(Boolean(pid));
  const [pres, setPres] = useState<{ title: string; text: string } | null>(null);
  const [note, setNote] = useState("");
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    k.listChats().then((c) => setRecent(c.slice(0, KEEP)), () => setRecent([]));
    if (pid) describe(pid).then(setPres, () => setPres(null));
  }, [k, pid]);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  const save = useCallback(
    async (msgs: ChatMessage[]) => {
      try {
        const first = msgs.find((m) => m.role === "user")?.content ?? "";
        const now = new Date().toISOString();
        let saved: Chat;
        if (chat) [saved] = await k.db.update("chats", { id: chat.id }, { messages: msgs, updated_at: now });
        else [saved] = await k.db.insert("chats", [{ title: chatTitle(first), messages: msgs, presentation_id: pid }]);
        if (!saved) return;
        setChat(saved);
        const list = [saved, ...recent.filter((c) => c.id !== saved.id)];
        // The last 20 are at hand; older ones are archived, never erased (0026).
        for (const old of list.slice(KEEP)) await k.archiveChat(old.id).catch(() => undefined);
        setRecent(list.slice(0, KEEP));
      } catch {
        setNote("This chat couldn't be kept (run migration 0023); it works for now.");
      }
    },
    [chat, k, pid, recent],
  );

  async function ask(question: string | null, strong = false) {
    const base = question ? [...messages, { role: "user" as const, content: question }] : messages.slice(0, -1);
    if (!base.length || base[base.length - 1].role !== "user") return;
    setMessages([...base, { role: "assistant", content: "" }]);
    setText("");
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: base.map(({ role, content }) => ({ role, content })), context: usePres && pres ? pres.text : undefined, strong }),
      });
      if (!res.ok || !res.body) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? "The AI couldn't answer. Try again.");
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let all = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        all += dec.decode(value, { stream: true });
        const nl = all.indexOf("\n");
        const model = all.startsWith("model: ") && nl > 0 ? all.slice(7, nl) : undefined;
        const raw = model ? all.slice(nl + 1) : all.startsWith("model: ") ? "" : all;
        setMessages([...base, { role: "assistant", content: splitFollowUps(raw).answer, model }]);
      }
      const nl = all.indexOf("\n");
      const split = splitFollowUps(all.startsWith("model: ") ? all.slice(nl + 1) : all);
      const finalMsgs: ChatMessage[] = [...base, { role: "assistant", content: split.answer, followUps: split.followUps, model: all.startsWith("model: ") ? all.slice(7, nl) : undefined }];
      setMessages(finalMsgs);
      await save(finalMsgs);
    } catch (e) {
      setMessages(base);
      if (question) setText(question);
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function addToOutline(content: string) {
    if (!pid) return;
    try {
      const o = await k.outlineOf(pid);
      const groups = ordered(o);
      const section = groups.length ? groups[groups.length - 1].section : await k.addSection(pid, "From Ask AI", true);
      const intent = content.replace(/\s+/g, " ").trim().slice(0, 300);
      await k.addItem(section, { page_type: "assertion", intent, suggested_by: "claude" });
      setNote(`Added to “${section.title || "the last section"}” in your Plan, as an assertion to write in your own words.`);
    } catch (e) {
      setNote(e instanceof Error ? e.message : String(e));
    }
  }

  const lastQuestion = (i: number) => [...messages.slice(0, i)].reverse().find((m) => m.role === "user")?.content ?? "";
  const selectionIn = (el: HTMLElement | null) => {
    const sel = typeof window !== "undefined" ? window.getSelection() : null;
    return sel && el && !sel.isCollapsed && el.contains(sel.anchorNode) ? sel.toString().trim() : "";
  };

  return (
    <Drawer title="Ask AI" onClose={onClose}>
      <div className="chat">
        <div className="row chat-top">
          <button className="small" onClick={() => { setChat(null); setMessages([]); setNote(""); setError(""); }}>New chat</button>
          {recent.length > 0 && <button className="small ghost" aria-expanded={showRecent} onClick={() => setShowRecent(!showRecent)}>Recent chats ({recent.length})</button>}
          <span className="spacer" />
          {pid && pres && (
            <label className="inline small" title="The AI sees this presentation's title, purpose, audience and outline">
              <input type="checkbox" checked={usePres} onChange={(e) => setUsePres(e.target.checked)} /> Use “{pres.title}”
            </label>
          )}
        </div>
        {showRecent && (
          <ul className="chat-recent">
            {recent.map((c) => (
              <li key={c.id} className="row" style={{ gap: 4, flexWrap: "nowrap" }}>
                <button className="ghost" style={{ flex: 1 }} onClick={() => { setChat(c); setMessages(c.messages); setShowRecent(false); }}>
                  <span>{c.title || "Untitled chat"}</span>
                  <span className="small muted">{new Date(c.updated_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                </button>
                <button
                  className="small ghost"
                  aria-label={`Move "${c.title || "Untitled chat"}" to Trash`}
                  title="Move to Trash (it can be restored from Trash)"
                  onClick={async () => {
                    await k.deleteChat(c.id).catch(() => setNote("Couldn't move the chat to Trash (run migration 0026)."));
                    setRecent((r) => r.filter((x) => x.id !== c.id));
                    if (chat?.id === c.id) { setChat(null); setMessages([]); }
                  }}
                >
                  ✕
                </button>
              </li>
            ))}
            <li className="small muted" style={{ padding: "6px 8px" }}>Older chats are archived; deleted ones are in <a href="/trash">Trash</a>.</li>
          </ul>
        )}
        <p className="small chat-note">The AI&apos;s general knowledge, to think with: not evidence. For a talk, find and check the source. Nothing that could identify a patient, student or employee.</p>

        <div className="chat-log" aria-live="polite">
          {messages.length === 0 && (
            <div className="chat-empty small muted">
              <p>Ask anything. For example:</p>
              <ul>
                {(pid ? ["What's missing from my outline?", "How could I open this talk?", "What do people disagree about on this topic?"] : ["What's known about sleep and learning?", "How do I make a lecture more interactive?", "What's a good structure for a board briefing?"]).map((s) => (
                  <li key={s}><button className="small ghost" onClick={() => void ask(s)}>{s}</button></li>
                ))}
              </ul>
            </div>
          )}
          {messages.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="chat-msg you"><p>{m.content}</p></div>
            ) : (
              <AnswerBlock
                key={i}
                m={m}
                busy={busy && i === messages.length - 1}
                last={i === messages.length - 1}
                inPresentation={Boolean(pid)}
                onEvidence={(sel) => { onClose(); router.push(`/discover?q=${encodeURIComponent((sel || lastQuestion(i)).slice(0, 200))}`); }}
                onOutline={(sel) => void addToOutline(sel || firstSentence(m.content) || lastQuestion(i))}
                onStronger={() => void ask(null, true)}
                onFollowUp={(q) => void ask(q)}
                selectionIn={selectionIn}
              />
            ),
          )}
          <div ref={end} />
        </div>
        {note && <p className="small notice" role="status" style={{ margin: 0 }}>{note}</p>}
        {error && <p className="small error" role="alert" style={{ margin: 0 }}>{error}</p>}
        <form
          className="chat-ask"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim() && !busy) void ask(text.trim());
          }}
        >
          <textarea
            aria-label="Your question"
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (text.trim() && !busy) void ask(text.trim());
              }
            }}
            placeholder="Ask a question…"
            autoFocus
          />
          <button className="primary" disabled={busy || !text.trim()}>{busy ? <><Spinner claude /> Thinking…</> : "Send"}</button>
        </form>
      </div>
    </Drawer>
  );
}

function AnswerBlock({ m, busy, last, inPresentation, onEvidence, onOutline, onStronger, onFollowUp, selectionIn }: {
  onFollowUp: (question: string) => void;
  m: ChatMessage;
  busy: boolean;
  last: boolean;
  inPresentation: boolean;
  onEvidence: (selection: string) => void;
  onOutline: (selection: string) => void;
  onStronger: () => void;
  selectionIn: (el: HTMLElement | null) => string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const strong = m.model && !/haiku/i.test(m.model);
  return (
    <div className="chat-msg claude" ref={ref}>
      {m.content ? <Answer text={m.content} /> : <p className="small muted"><Spinner claude /> Thinking…</p>}
      {!busy && m.content && (
        <div className="row chat-actions">
          <button className="small ghost" onClick={() => onEvidence(selectionIn(ref.current))} title="Search the research databases for this (select part of the answer to search for just that)">Find evidence for this</button>
          {inPresentation && <button className="small ghost" onClick={() => onOutline(selectionIn(ref.current))} title="Add an assertion item to your Plan for this (select part of the answer to use just that)">Add to my outline</button>}
          {last && !strong && <button className="small ghost" onClick={onStronger} title="Ask the same question of a stronger, slower model">Ask again with a stronger model</button>}
          {m.model && <span className="small muted">{strong ? "Stronger model" : "Quick model"}</span>}
        </div>
      )}
      {!busy && last && (m.followUps?.length ?? 0) > 0 && (
        <div className="chat-followups" role="group" aria-label="Ask next">
          {m.followUps!.map((q) => (
            <button key={q} className="small" onClick={() => onFollowUp(q)}>{q}</button>
          ))}
        </div>
      )}
    </div>
  );
}
