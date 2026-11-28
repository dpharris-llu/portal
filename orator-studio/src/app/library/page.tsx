"use client";
/**
 * The Library (F-160): your images, files and links that aren't evidence,
 * and the LLU library of brand images and logos, which administrators add
 * and everyone can use. Upload files, add links (video by link only), give
 * images alt text and credit, and keep an image as evidence when it is one.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { Drawer } from "@/components/Drawer";
import { knowledge } from "@/knowledge/client";
import type { LibraryItem, LibraryKind } from "@/knowledge/types";
import { browserSupabase } from "@/lib/supabase/client";
import { cleanUrl, kindOfFile, looksLikeVideo, storeFile } from "@/library/files";
import { bringInDeckImages } from "@/library/fromDecks";
import { ItemEditor } from "@/library/ItemEditor";
import { Thumb } from "@/library/Thumb";

const KINDS: [LibraryKind | "all", string][] = [["all", "Everything"], ["image", "Images"], ["file", "Files"], ["link", "Links"], ["video", "Videos"]];

export default function LibraryPage() {
  const k = knowledge();
  const [items, setItems] = useState<LibraryItem[] | null>(null);
  const [scope, setScope] = useState<LibraryItem["scope"]>("personal");
  const [kind, setKind] = useState<LibraryKind | "all">("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<LibraryItem | null>(null);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [link, setLink] = useState({ url: "", title: "" });
  const [admin, setAdmin] = useState(false);
  const [me, setMe] = useState<string | null>(null);
  const online = Boolean(browserSupabase());

  const load = useCallback(async () => {
    try {
      setItems(await k.listLibrary());
    } catch (e) {
      setItems([]);
      setError(e instanceof Error && /library_items/.test(e.message) ? "The Library isn't set up in the database yet: run supabase/migrations/0013_library.sql in the Supabase SQL Editor." : e instanceof Error ? e.message : String(e));
    }
  }, [k]);
  useEffect(() => {
    void load();
    void k.userId().then(setMe).catch(() => undefined);
    const sb = browserSupabase();
    if (sb) void sb.rpc("is_app_admin").then(({ data }) => setAdmin(Boolean(data)));
  }, [k, load]);

  const canAdd = scope === "personal" || admin;
  const shown = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return (items ?? [])
      .filter((i) => i.scope === scope)
      .filter((i) => kind === "all" || i.kind === kind)
      .filter((i) => words.every((w) => `${i.title} ${i.tags.join(" ")} ${i.alt} ${i.credit} ${i.url ?? ""}`.toLowerCase().includes(w)));
  }, [items, scope, kind, q]);
  const tags = useMemo(() => [...new Set((items ?? []).filter((i) => i.scope === scope).flatMap((i) => i.tags))].sort(), [items, scope]);

  async function upload(list: FileList | null) {
    // A copy: the picker's own list empties when the input is reset.
    const files = list ? [...list] : [];
    if (!files.length) return;
    setError("");
    try {
      let n = 0;
      for (const file of files) {
        setBusy(`Storing ${file.name} (${++n} of ${files.length})…`);
        const where = await storeFile(file, scope);
        await k.addLibraryItem({ kind: kindOfFile(file), scope, title: file.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " "), ...where });
      }
      setMessage(`Added ${files.length} file${files.length === 1 ? "" : "s"}. Give images alt text and credit: open each one.`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
    }
  }

  async function addLink() {
    const url = cleanUrl(link.url);
    if (!url) return setError("That isn't a web address.");
    setError("");
    try {
      await k.addLibraryItem({ kind: looksLikeVideo(url) ? "video" : "link", scope, title: link.title.trim() || url.replace(/^https?:\/\/(www\.)?/, "").slice(0, 80), url });
      setLink({ url: "", title: "" });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  async function fromDecks() {
    setError("");
    setBusy("Looking through your decks…");
    try {
      const r = await bringInDeckImages(k, setBusy);
      setMessage(r.images ? `Brought ${r.images} image${r.images === 1 ? "" : "s"} into your Library, used on ${r.pages} page${r.pages === 1 ? "" : "s"}.${r.missing ? ` ${r.missing} couldn't be found in this browser.` : ""}` : r.missing ? `${r.missing} image${r.missing === 1 ? "" : "s"} couldn't be found in this browser: open the deck on the computer it was made on.` : "No images left in this browser only: they're all in the Library.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
    }
  }

  return (
    <>
      <TopBar />
      <main className="wide stack" style={{ gap: 20 }}>
        <header className="page-head">
          <div>
            <p className="eyebrow">Library</p>
            <h1>Images, files and links</h1>
            <p className="lede">Everything you use in talks that isn&apos;t evidence: photos, logos, diagrams, handouts, web pages and videos. Use them on any page, attach them to a presentation, and share them with the room.</p>
          </div>
        </header>

        <div className="discover-tabs" role="tablist" aria-label="Whose library">
          <button role="tab" aria-selected={scope === "personal"} className={scope === "personal" ? "primary" : ""} onClick={() => setScope("personal")}>Your Library</button>
          <button role="tab" aria-selected={scope === "llu"} className={scope === "llu" ? "primary" : ""} onClick={() => setScope("llu")}>LLU library</button>
        </div>

        {message && <p className="notice" role="status">{message}</p>}
        {error && <p className="notice" role="alert">{error}</p>}
        {busy && <p className="small" role="status">{busy}</p>}

        {canAdd ? (
          <section className="discover-panel stack" style={{ gap: 12 }}>
            <div className="row" style={{ alignItems: "flex-end" }}>
              <label className="button primary" style={{ cursor: "pointer" }}>
                Upload images or files
                <input type="file" multiple hidden onChange={(e) => { void upload(e.target.files); e.target.value = ""; }} />
              </label>
              <span className="small muted">Images are brought to projector quality (1920 pixels at most) and their hidden details, such as location, removed. Files up to 50 MB. No patient images or identifiable patient information.</span>
            </div>
            <form className="row" style={{ alignItems: "flex-end" }} onSubmit={(e) => { e.preventDefault(); void addLink(); }}>
              <label style={{ flex: "2 1 260px" }}>
                Add a link or a video link
                <input value={link.url} onChange={(e) => setLink({ ...link, url: e.target.value })} placeholder="A Panopto, YouTube or Vimeo link, or any web page" />
              </label>
              <label style={{ flex: "1 1 200px" }}>
                Title
                <input value={link.title} onChange={(e) => setLink({ ...link, title: e.target.value })} placeholder="What it is" />
              </label>
              <button className="small" disabled={!link.url.trim()}>Add link</button>
            </form>
            <p className="small muted" style={{ margin: 0 }}>
              A paper, report, spreadsheet or document to draw <em>facts</em> from belongs in your Body of Knowledge instead: <a href="/knowledge">Body of Knowledge → Add your own</a>, where it&apos;s read and every fact keeps its place in the file.
            </p>
            <details className="small lib-help">
              <summary>A video you took yourself?</summary>
              <p>The Library keeps videos as links, so they play smoothly from wherever they&apos;re hosted. To use your own:</p>
              <ol>
                <li><strong>Trim it first</strong> on your phone or computer: short clips (under two minutes) hold a room best.</li>
                <li><strong>Check permission.</strong> Everyone recognizable in it should have agreed to it being shown. Never patients or identifiable patient information.</li>
                <li>
                  <strong>Upload it where it plays by link:</strong> <strong>Panopto</strong>, LLU&apos;s video service: in the video&apos;s Share settings, choose who can watch. People at LLU can sign in to see it; for an audience from outside LLU, choose the link option your department allows. Or YouTube as <em>Unlisted</em> (anyone with the link can watch; it isn&apos;t listed or searchable; <em>Private</em> won&apos;t play for your audience), or Vimeo with link-only privacy.
                </li>
                <li><strong>Turn on captions</strong> (Panopto and YouTube can make them automatically: check them) for people who can&apos;t hear it, or a noisy room.</li>
                <li><strong>Copy the share link and add it here.</strong> YouTube videos show their still frame.</li>
                <li><strong>Keep a copy on your laptop</strong> in case the venue&apos;s internet fails.</li>
              </ol>
            </details>
            {scope === "llu" && <p className="small muted" style={{ margin: 0 }}>You&apos;re an administrator: what you add here is available to everyone.</p>}
            {scope === "personal" && online && (
              <p className="small muted" style={{ margin: 0 }}>
                Images in decks made before the Library are kept only in the browser they were added in.{" "}
                <button className="small ghost" disabled={Boolean(busy)} onClick={fromDecks}>Bring them into your Library</button>
              </p>
            )}
          </section>
        ) : (
          <p className="small muted">The LLU library holds brand images and logos for everyone; administrators add to it.</p>
        )}
        {!online && <p className="small muted">Local mode: the Library is kept in this browser. Sign in to keep it online and use it on any computer.</p>}

        <div className="row">
          <input aria-label="Search the Library" placeholder="Search by title, tag, credit…" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: "1 1 240px" }} />
          <select aria-label="Kind" value={kind} onChange={(e) => setKind(e.target.value as LibraryKind | "all")} style={{ width: "auto" }}>
            {KINDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        {tags.length > 0 && (
          <div className="row small" style={{ gap: 6 }}>
            {tags.map((t) => <button key={t} className="small ghost pill" onClick={() => setQ(t)}>{t}</button>)}
          </div>
        )}

        {items === null ? (
          <p className="small muted">Loading…</p>
        ) : shown.length === 0 ? (
          <p className="small muted">{(items ?? []).some((i) => i.scope === scope) ? "Nothing matches." : scope === "llu" ? "The LLU library is empty so far." : "Nothing here yet. Upload images or files, or add a link."}</p>
        ) : (
          <ul className="lib-grid">
            {shown.map((i) => (
              <li key={i.id}>
                <button className="lib-card" onClick={() => setOpen(i)}>
                  <Thumb item={i} />
                  <span className="lib-title">{i.title || "Untitled"}</span>
                  <span className="lib-meta">
                    {i.kind}
                    {i.role === "evidence" ? " · evidence" : ""}
                    {i.kind === "image" && !i.alt ? " · needs alt text" : ""}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
      {open && (
        <Drawer title={open.title || "Library item"} onClose={() => setOpen(null)}>
          <ItemEditor
            key={open.id}
            k={k}
            item={open}
            canEdit={open.scope === "personal" ? open.owner_id === me || !online : admin}
            onChanged={() => { void load().then(() => setMessage("Saved.")); setOpen(null); }}
            onRemoved={() => { setOpen(null); void load(); }}
          />
        </Drawer>
      )}
    </>
  );
}
