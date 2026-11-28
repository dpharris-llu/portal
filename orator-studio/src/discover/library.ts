/**
 * A reference library exported from Zotero, EndNote, Mendeley or Papers
 * (F-143): RIS or BibTeX, read into plain entries. Entries with a DOI are
 * looked up in OpenAlex for their abstract or full text; the rest are listed
 * for the author to upload or set aside to explore.
 */

export type LibraryEntry = { title: string; authors: string[]; year?: string; doi?: string; venue?: string };

const cleanDoi = (d: string | undefined) => d?.trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, "").replace(/^doi:\s*/i, "").replace(/[.,;]$/, "") || undefined;

/** RIS: one tag per line ("TI  - Title"), records end with "ER  -". */
export function parseRis(text: string): LibraryEntry[] {
  const out: LibraryEntry[] = [];
  let cur: Record<string, string[]> = {};
  const flush = () => {
    const title = (cur.TI ?? cur.T1 ?? cur.CT ?? cur.BT ?? [])[0];
    if (title) {
      const year = /\d{4}/.exec((cur.PY ?? cur.Y1 ?? cur.DA ?? [])[0] ?? "")?.[0];
      const doi = cleanDoi((cur.DO ?? [])[0] ?? (cur.UR ?? []).find((u) => /doi\.org\//i.test(u)));
      const venue = (cur.JO ?? cur.T2 ?? cur.JF ?? cur.JA ?? [])[0];
      out.push({ title: title.trim(), authors: (cur.AU ?? cur.A1 ?? []).map((a) => a.trim()), ...(year ? { year } : {}), ...(doi ? { doi } : {}), ...(venue ? { venue: venue.trim() } : {}) });
    }
    cur = {};
  };
  for (const line of text.split(/\r?\n/)) {
    const m = /^([A-Z][A-Z0-9])  -\s?(.*)$/.exec(line);
    if (!m) continue;
    if (m[1] === "ER") flush();
    else (cur[m[1]] ??= []).push(m[2]);
  }
  if (Object.keys(cur).length) flush();
  return out;
}

/** BibTeX: @type{key, field = {value} or "value", ...}, with nested braces. */
export function parseBibtex(text: string): LibraryEntry[] {
  const out: LibraryEntry[] = [];
  const re = /@(\w+)\s*\{/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (/^(comment|string|preamble)$/i.test(m[1])) continue;
    // Find the entry's closing brace.
    let depth = 1;
    let i = re.lastIndex;
    for (; i < text.length && depth; i++) {
      if (text[i] === "{") depth++;
      else if (text[i] === "}") depth--;
    }
    const body = text.slice(re.lastIndex, i - 1);
    re.lastIndex = i;
    const fields: Record<string, string> = {};
    const f = /(\w+)\s*=\s*/g;
    let fm: RegExpExecArray | null;
    while ((fm = f.exec(body))) {
      let j = f.lastIndex;
      let value = "";
      if (body[j] === "{") {
        let d = 1;
        const s = ++j;
        for (; j < body.length && d; j++) {
          if (body[j] === "{") d++;
          else if (body[j] === "}") d--;
        }
        value = body.slice(s, j - 1);
      } else if (body[j] === '"') {
        const s = ++j;
        while (j < body.length && body[j] !== '"') j++;
        value = body.slice(s, j++);
      } else {
        const s = j;
        while (j < body.length && body[j] !== ",") j++;
        value = body.slice(s, j);
      }
      fields[fm[1].toLowerCase()] = value.replace(/[{}]/g, "").replace(/\s+/g, " ").trim();
      f.lastIndex = j;
    }
    if (!fields.title) continue;
    const doi = cleanDoi(fields.doi ?? (fields.url && /doi\.org\//i.test(fields.url) ? fields.url : undefined));
    const year = /\d{4}/.exec(fields.year ?? fields.date ?? "")?.[0];
    const venue = fields.journal ?? fields.journaltitle ?? fields.booktitle;
    out.push({ title: fields.title, authors: fields.author ? fields.author.split(/\s+and\s+/i).map((a) => a.trim()) : [], ...(year ? { year } : {}), ...(doi ? { doi } : {}), ...(venue ? { venue } : {}) });
  }
  return out;
}

/** Either format, recognized by its content. */
export function parseLibrary(text: string): LibraryEntry[] {
  return /^\s*TY  -/m.test(text) ? parseRis(text) : parseBibtex(text);
}
