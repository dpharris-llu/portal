"use client";
/**
 * Describe the talk (F-148): its type, title, purpose, audience, minutes,
 * event and date, and its pace. Used to create a presentation and to change
 * its details. The type shows its typical shape, since that is what the
 * suggested outline will start from.
 *
 * Examples sit under each label, not inside the box (product owner: text in
 * the box is distracting; screen readers announce a hint tied to the box with
 * aria-describedby, and a placeholder vanishes as soon as you type).
 */
import { useId } from "react";
import type { PresentationDetails } from "@/knowledge/repo";
import { describeBudget, minutesWord, PRESENTATION_TYPES, typeOf, type PresentationKind } from "./presentationTypes";

export type DetailsDraft = { title: string; kind: PresentationKind; purpose: string; audience: string; minutes: string; event: string; presented_on: string; pace: string };

export const draftOf = (p?: Partial<PresentationDetails>): DetailsDraft => ({
  title: p?.title ?? "",
  kind: p?.kind ?? "lecture",
  purpose: p?.purpose ?? "",
  audience: p?.audience ?? "",
  minutes: p?.minutes ? String(p.minutes) : "",
  event: p?.event ?? "",
  presented_on: p?.presented_on ?? "",
  pace: p?.pace ? String(p.pace) : "",
});

const clamp = (v: string, lo: number, hi: number) => (v.trim() && Number(v) > 0 ? Math.max(lo, Math.min(hi, Number(v))) : null);

export const detailsOf = (d: DetailsDraft): PresentationDetails => ({
  title: d.title.trim() || "Untitled presentation",
  kind: d.kind,
  purpose: d.purpose.trim(),
  audience: d.audience.trim(),
  minutes: clamp(d.minutes, 1, 480) === null ? null : Math.round(clamp(d.minutes, 1, 480)!),
  event: d.event.trim(),
  presented_on: d.presented_on || null,
  pace: clamp(d.pace, 0.25, 30),
});

export function PresentationForm({ value, onChange, titleAutoFocus }: { value: DetailsDraft; onChange: (d: DetailsDraft) => void; titleAutoFocus?: boolean }) {
  const set = (patch: Partial<DetailsDraft>) => onChange({ ...value, ...patch });
  const type = typeOf(value.kind);
  const d = detailsOf(value);
  const id = useId();
  const hint = (name: string, text: string) => <span id={`${id}-${name}`} className="field-hint">{text}</span>;
  const described = (name: string) => ({ "aria-describedby": `${id}-${name}` });
  return (
    <div className="stack" style={{ gap: 14 }}>
      <fieldset className="type-choice">
        <legend>What kind of talk?</legend>
        <div className="type-grid">
          {PRESENTATION_TYPES.map((t) => (
            <label key={t.id} className={`type-card${value.kind === t.id ? " on" : ""}`}>
              <input type="radio" name="kind" value={t.id} checked={value.kind === t.id} onChange={() => set({ kind: t.id })} />
              <strong>{t.name}</strong>
              <span className="small muted">{t.blurb}</span>
            </label>
          ))}
        </div>
        <p className="small muted" style={{ margin: 0 }}>
          A {type.name.toLowerCase()} usually runs: {type.shape.join(" → ")}. The suggested outline starts from this; you can change anything.
        </p>
      </fieldset>

      <label>
        Title
        {hint("title", "For example: Why weekly rest matters for clinicians")}
        <input value={value.title} autoFocus={titleAutoFocus} onChange={(e) => set({ title: e.target.value })} {...described("title")} />
      </label>
      <div className="row" style={{ alignItems: "flex-end" }}>
        <label style={{ flex: "2 1 280px" }}>
          Purpose: what should change because of this talk?
          {hint("purpose", `For example: ${type.purposeHint}`)}
          <input value={value.purpose} onChange={(e) => set({ purpose: e.target.value })} {...described("purpose")} />
        </label>
        <label style={{ flex: "1 1 220px" }}>
          Audience
          {hint("audience", `For example: ${type.audienceHint}`)}
          <input value={value.audience} onChange={(e) => set({ audience: e.target.value })} {...described("audience")} />
        </label>
      </div>
      <div className="row" style={{ alignItems: "flex-end" }}>
        <label style={{ flex: "2 1 240px" }}>
          Event
          {hint("event", "For example: Nursing Grand Rounds")}
          <input value={value.event} onChange={(e) => set({ event: e.target.value })} {...described("event")} />
        </label>
        <label style={{ flex: "0 1 170px" }}>
          Date
          <input type="date" value={value.presented_on} onChange={(e) => set({ presented_on: e.target.value })} />
        </label>
        <label style={{ flex: "0 1 110px" }}>
          Minutes
          <input type="number" min={1} max={480} value={value.minutes} onChange={(e) => set({ minutes: e.target.value })} />
        </label>
        <label style={{ flex: "0 1 150px" }}>
          Minutes a page
          <input type="number" min={0.25} max={30} step={0.25} value={value.pace} onChange={(e) => set({ pace: e.target.value })} aria-describedby={`${id}-pace`} />
        </label>
      </div>
      <p id={`${id}-pace`} className="small muted" style={{ margin: 0 }}>
        {describeBudget(d)} {d.pace ? `Your own pace; the usual for a ${type.name.toLowerCase()} is about ${minutesWord(type.pace)} a page.` : `The usual pace for a ${type.name.toLowerCase()}; set your own if you speak faster or slower.`}
      </p>
    </div>
  );
}
