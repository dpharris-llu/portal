/**
 * Undo and redo for the page editor's outline changes. Each change made
 * through the returned repo records how to reverse it: a label put back, an
 * item moved back, a removed item restored with its evidence links, a link
 * removed again. Page edits keep their own history (src/model/history.ts);
 * the editor keeps one list of steps across both, so Undo means "the last
 * thing I did", whatever it was.
 */
import type { Repo } from "@/knowledge/repo";
import type { Id, LinkRole, OutlineItem, OutlineItemFact, OutlineSection } from "@/knowledge/types";
import type { Outline } from "./outline";

export type Step = { label: string; deck: true } | { label: string; undo: () => Promise<unknown>; redo: () => Promise<unknown> };

const pick = <T extends object>(row: T, keys: string[]) => Object.fromEntries(keys.map((k) => [k, (row as Record<string, unknown>)[k]])) as Partial<T>;

export function undoableOutline(k: Repo, record: (s: Step) => void): Repo {
  const itemRow = async (id: Id) => (await k.db.select("outline_items", { id }))[0];
  const sectionRow = async (id: Id) => (await k.db.select("outline_sections", { id }))[0];
  const presentationOf = (o: Outline, itemOrSection: Id) => o.items.find((i) => i.id === itemOrSection)?.presentation_id ?? o.sections.find((s) => s.id === itemOrSection)?.presentation_id ?? o.sections[0]?.presentation_id;

  return {
    ...k,
    async updateItem(id: Id, patch: Parameters<Repo["updateItem"]>[1]) {
      const before = await itemRow(id);
      const row = await k.updateItem(id, patch);
      if (before) record({ label: "Changed an item", undo: () => k.updateItem(id, pick(before, Object.keys(patch))), redo: () => k.updateItem(id, patch) });
      return row;
    },
    async updateSection(id: Id, patch: Parameters<Repo["updateSection"]>[1]) {
      const before = await sectionRow(id);
      const row = await k.updateSection(id, patch);
      if (before) record({ label: "Changed a section", undo: () => k.updateSection(id, pick(before, Object.keys(patch))), redo: () => k.updateSection(id, patch) });
      return row;
    },
    async moveItem(o: Outline, id: Id, dir: -1 | 1) {
      const moved = await k.moveItem(o, id, dir);
      const pid = presentationOf(o, id);
      if (moved && pid) record({ label: "Moved an item", undo: async () => k.moveItem(await k.outlineOf(pid), id, dir === 1 ? -1 : 1), redo: async () => k.moveItem(await k.outlineOf(pid), id, dir) });
      return moved;
    },
    async moveSection(o: Outline, id: Id, dir: -1 | 1) {
      const moved = await k.moveSection(o, id, dir);
      const pid = presentationOf(o, id);
      if (moved && pid) record({ label: "Moved a section", undo: async () => k.moveSection(await k.outlineOf(pid), id, dir === 1 ? -1 : 1), redo: async () => k.moveSection(await k.outlineOf(pid), id, dir) });
      return moved;
    },
    async addItem(section: Pick<OutlineSection, "id" | "presentation_id">, item: Parameters<Repo["addItem"]>[1]) {
      const row = await k.addItem(section, item);
      record({ label: "Added an item", undo: () => k.removeItem(row.id), redo: () => k.restoreItem(row, []) });
      return row;
    },
    async addSection(presentationId: Id, title?: string, sectionPage?: boolean) {
      const row = await k.addSection(presentationId, title, sectionPage);
      record({ label: "Added a section", undo: () => k.removeSection(row.id), redo: () => k.restoreSection(row, [], []) });
      return row;
    },
    async removeItem(id: Id) {
      const row = await itemRow(id);
      const links = await k.db.select("outline_item_facts", { item_id: id });
      const batch = await k.removeItem(id);
      if (row) record({ label: "Removed an item", undo: () => k.restoreItem(row, links), redo: () => k.removeItem(id) });
      return batch;
    },
    async removeSection(id: Id) {
      const row = await sectionRow(id);
      // Only what's in the Plan now: items removed earlier stay removed if this is undone.
      const items: OutlineItem[] = (await k.db.select("outline_items", { section_id: id })).filter((i) => !i.removed_at);
      const links: OutlineItemFact[] = items.length ? await k.db.select("outline_item_facts", { item_id: items.map((i) => i.id) }) : [];
      const batch = await k.removeSection(id);
      if (row) record({ label: "Removed a section", undo: () => k.restoreSection(row, items, links), redo: () => k.removeSection(id) });
      return batch;
    },
    async linkItemFacts(item: Pick<OutlineItem, "id" | "presentation_id">, factIds: Id[], role: LinkRole = "supports") {
      const added = await k.linkItemFacts(item, factIds, role);
      if (added.length)
        record({
          label: `Linked ${added.length} fact${added.length === 1 ? "" : "s"}`,
          undo: async () => {
            for (const l of added) await k.unlinkItemFact(l.item_id, l.fact_id);
          },
          redo: () => k.linkItemFacts(item, added.map((l) => l.fact_id), role),
        });
      return added;
    },
    async unlinkItemFact(itemId: Id, factId: Id) {
      const [link] = await k.db.select("outline_item_facts", { item_id: itemId, fact_id: factId });
      await k.unlinkItemFact(itemId, factId);
      if (link) record({ label: "Unlinked a fact", undo: () => k.linkItemFacts({ id: itemId, presentation_id: link.presentation_id }, [factId], link.role), redo: () => k.unlinkItemFact(itemId, factId) });
    },
    async attachMaterial(presentationId: Id, itemId: Id, shared = false) {
      const had = (await k.db.select("presentation_materials", { presentation_id: presentationId, item_id: itemId }))[0];
      const row = await k.attachMaterial(presentationId, itemId, shared);
      if (!had) record({ label: "Attached a material", undo: () => k.detachMaterial(presentationId, itemId), redo: () => k.db.insert("presentation_materials", [row]) });
      return row;
    },
    async detachMaterial(presentationId: Id, itemId: Id) {
      const [row] = await k.db.select("presentation_materials", { presentation_id: presentationId, item_id: itemId });
      await k.detachMaterial(presentationId, itemId);
      if (row) record({ label: "Removed a material", undo: () => k.db.insert("presentation_materials", [row]), redo: () => k.detachMaterial(presentationId, itemId) });
    },
    async setMaterialShared(presentationId: Id, itemId: Id, shared: boolean) {
      const row = await k.setMaterialShared(presentationId, itemId, shared);
      record({ label: shared ? "Shared a material with the room" : "Stopped sharing a material", undo: () => k.setMaterialShared(presentationId, itemId, !shared), redo: () => k.setMaterialShared(presentationId, itemId, shared) });
      return row;
    },
    async setItemFactRole(itemId: Id, factId: Id, role: LinkRole) {
      const [link] = await k.db.select("outline_item_facts", { item_id: itemId, fact_id: factId });
      const row = await k.setItemFactRole(itemId, factId, role);
      if (link) record({ label: "Changed a fact's role", undo: () => k.setItemFactRole(itemId, factId, link.role), redo: () => k.setItemFactRole(itemId, factId, role) });
      return row;
    },
  };
}
