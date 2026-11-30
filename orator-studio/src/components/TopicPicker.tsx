"use client";
/**
 * Topics on one thing (a source or an assertion): chips you can remove, and a
 * box to add more (Enter or a comma adds; names already in use are offered).
 * Inherited topics, when given, show as outlined chips that link to where they
 * came from and can't be removed here.
 */
import { useId, useState } from "react";
import Link from "next/link";
import { parseTopics, topicKey, withoutTopic } from "@/knowledge/topicLabels";

export function TopicPicker({
  topics,
  known,
  onChange,
  disabled,
  inherited = [],
  compact,
  label = "Topics",
}: {
  topics: string[];
  known: string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
  inherited?: Array<{ name: string; title: string }>;
  compact?: boolean;
  label?: string;
}) {
  const [text, setText] = useState("");
  const listId = useId();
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
          <Link href={`/knowledge/topics/${encodeURIComponent(topicKey(t))}`}>{t}</Link>
          {!disabled && (
            <button type="button" className="topic-x" aria-label={`Remove the topic ${t}`} onClick={() => onChange(withoutTopic(topics, t))}>×</button>
          )}
        </span>
      ))}
      {inherited.map((t) => (
        <Link key={`i-${t.name}`} href={`/knowledge/topics/${encodeURIComponent(topicKey(t.name))}`} className="topic-chip inherited" title={t.title}>
          {t.name}
        </Link>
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
        </>
      )}
    </div>
  );
}
