"use client";
/**
 * Topics on one thing (a source or an assertion): chips you can remove, and a
 * box to add more (Enter or a comma adds; names already in use are offered).
 * Inherited topics, when given, show as outlined chips and can't be removed
 * here. Clicking a topic opens it in a drawer (TopicDrawer). With `suggest`, a Suggest button asks
 * Claude; its ideas show as chips to accept one at a time or all at once.
 */
import { useId, useState } from "react";
import { useTopicDrawer } from "./TopicDrawer";
import { parseTopics, topicKey, withoutTopic } from "@/knowledge/topicLabels";
import { Spinner } from "@/components/Working";

export function TopicPicker({
  topics,
  known,
  onChange,
  disabled,
  inherited = [],
  compact,
  label = "Topics",
  suggest,
}: {
  topics: string[];
  known: string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
  inherited?: Array<{ name: string; title: string }>;
  compact?: boolean;
  label?: string;
  /** Ask Claude for topics; resolves to names not already given. */
  suggest?: () => Promise<string[]>;
}) {
  const [text, setText] = useState("");
  const [ideas, setIdeas] = useState<string[] | null>(null);
  const [asking, setAsking] = useState(false);
  const [askError, setAskError] = useState("");
  const ask = async () => {
    if (!suggest) return;
    setAsking(true);
    setAskError("");
    try {
      const got = await suggest();
      setIdeas(got);
    } catch (e) {
      setAskError(e instanceof Error ? e.message : String(e));
    } finally {
      setAsking(false);
    }
  };
  const take = (names: string[]) => {
    const next = names.reduce((acc, t) => (acc.some((x) => topicKey(x) === topicKey(t)) ? acc : [...acc, t]), topics);
    const left = (ideas ?? []).filter((i) => !names.includes(i));
    setIdeas(left.length ? left : null);
    if (next.length !== topics.length) onChange(next);
  };
  const listId = useId();
  const drawer = useTopicDrawer();
  const add = (raw: string) => {
    const next = parseTopics(raw, known).reduce((acc, t) => (acc.some((x) => topicKey(x) === topicKey(t)) ? acc : [...acc, t]), topics);
    setText("");
    if (next.length !== topics.length) onChange(next);
  };
  const offered = known.filter((t) => !topics.some((x) => topicKey(x) === topicKey(t)));
  return (
    <div className={`topic-picker${compact ? " compact" : ""}`} role="group" aria-label={label}>
      {topics.map((t) => (
        <span key={t} className="topic-chip">
          <button type="button" className="topic-name" onClick={() => drawer.open(t)} title="See everything with this topic">{t}</button>
          {!disabled && (
            <button type="button" className="topic-x" aria-label={`Remove the topic ${t}`} onClick={() => onChange(withoutTopic(topics, t))}>×</button>
          )}
        </span>
      ))}
      {inherited.map((t) => (
        <button key={`i-${t.name}`} type="button" className="topic-chip inherited" title={t.title} onClick={() => drawer.open(t.name)}>
          {t.name}
        </button>
      ))}
      {!disabled && (
        <>
          <input
            className="topic-input"
            aria-label={`Add a topic`}
            placeholder={topics.length || inherited.length ? "+ topic" : "+ Add a topic"}
            value={text}
            list={listId}
            onChange={(e) => {
              const v = e.target.value;
              if (/[,;]/.test(v)) add(v);
              else setText(v);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && text.trim()) {
                e.preventDefault();
                add(text);
              } else if (e.key === "Backspace" && !text && topics.length) {
                onChange(topics.slice(0, -1));
              }
            }}
            onBlur={() => text.trim() && add(text)}
          />
          <datalist id={listId}>
            {offered.map((t) => <option key={t} value={t} />)}
          </datalist>
          {suggest && ideas === null && (
            <button type="button" className="small ghost topic-suggest" disabled={asking} onClick={ask} title="Claude suggests topics, reusing the ones you already have">
              {asking ? <><Spinner claude /> Thinking…</> : "✦ Suggest"}
            </button>
          )}
        </>
      )}
      {ideas !== null && !disabled && (
        <span className="topic-ideas" role="group" aria-label="Claude's suggestions">
          {ideas.length === 0 ? (
            <span className="small muted">Claude has nothing to add.</span>
          ) : (
            <>
              <span className="small muted">Claude suggests:</span>
              {ideas.map((t) => (
                <button key={t} type="button" className="topic-chip idea" onClick={() => take([t])} title={known.some((k) => topicKey(k) === topicKey(t)) ? "A topic you already use" : "A new topic"}>
                  + {t}{known.some((k) => topicKey(k) === topicKey(t)) ? "" : " (new)"}
                </button>
              ))}
              {ideas.length > 1 && <button type="button" className="small ghost" onClick={() => take(ideas)}>Add all</button>}
            </>
          )}
          <button type="button" className="small ghost" onClick={() => setIdeas(null)}>{ideas.length ? "Dismiss" : "OK"}</button>
        </span>
      )}
      {askError && <span className="small error" role="alert">{askError}</span>}
    </div>
  );
}
