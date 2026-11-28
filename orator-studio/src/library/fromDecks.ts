"use client";
/**
 * Bring images kept only in this browser (imported decks, older uploads) into
 * the Library, so they show on any computer: each image is stored once, and
 * every page using it now refers to the Library copy. Each change to a deck
 * is an ordinary operation in its history.
 */
import { getAsset } from "@/lib/assets";
import { currentAuthorId, getRepo } from "@/lib/repo";
import { applyOp, makeOp, type Operation } from "@/model/ops";
import type { ImageBlock } from "@/model/types";
import type { Repo } from "@/knowledge/repo";
import { imageSize, storeFile } from "./files";

export async function bringInDeckImages(k: Repo, onProgress?: (msg: string) => void): Promise<{ images: number; pages: number; missing: number }> {
  const repo = getRepo();
  const me = { kind: "human" as const, id: await currentAuthorId() };
  const stored = new Map<string, string>(); // asset id -> library item id
  let pages = 0;
  let missing = 0;
  for (const summary of await repo.list()) {
    const loaded = await repo.load(summary.id);
    if (!loaded) continue;
    let deck = loaded.deck;
    const ops: Operation[] = [];
    for (const slide of Object.values(deck.slides)) {
      for (const block of slide.blocks) {
        if (block.type !== "image" || !block.src.startsWith("asset:")) continue;
        const assetId = block.src.slice(6);
        let itemId = stored.get(assetId);
        if (!itemId) {
          const blob = await getAsset(assetId);
          if (!blob) {
            missing++;
            continue;
          }
          onProgress?.(`Storing image ${stored.size + 1}…`);
          const file = new File([blob], `${assetId}.${(blob.type.split("/")[1] || "png").replace("jpeg", "jpg")}`, { type: blob.type || "image/png" });
          const where = await storeFile(file);
          const size = await imageSize(file);
          const item = await k.addLibraryItem({ kind: "image", title: block.alt || slide.claim || summary.title, alt: block.alt, credit: block.attribution ?? "", tags: ["from a deck"], ...where, ...(size ?? {}) });
          itemId = item.id;
          stored.set(assetId, itemId);
        }
        const op = makeOp({ kind: "block.replace", slideId: slide.id, block: { ...(block as ImageBlock), src: `library:${itemId}` } }, me, "Moved the image into the Library");
        deck = applyOp(deck, op);
        ops.push(op);
        pages++;
      }
    }
    if (ops.length) await repo.save(deck, ops);
  }
  return { images: stored.size, pages, missing };
}
