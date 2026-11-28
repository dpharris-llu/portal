"use client";
/** A "Choose from the Library" button: a drawer with the Library picker, filtered to the kinds that fit. */
import { useState } from "react";
import { Drawer } from "@/components/Drawer";
import { knowledge } from "@/knowledge/client";
import type { LibraryItem, LibraryKind } from "@/knowledge/types";
import { LibraryPicker } from "./LibraryPicker";

export function ChooseFromLibrary({ kinds, onChoose, label = "Choose from the Library" }: { kinds: LibraryKind[]; onChoose: (item: LibraryItem) => void; label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="small" onClick={() => setOpen(true)}>{label}</button>
      {open && (
        <Drawer title={label} onClose={() => setOpen(false)}>
          <LibraryPicker k={knowledge()} kinds={kinds} pickLabel="Use" onPick={(item) => { onChoose(item); setOpen(false); }} />
        </Drawer>
      )}
    </>
  );
}
