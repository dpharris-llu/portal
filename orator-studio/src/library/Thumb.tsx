"use client";
/** A Library item's picture: the image itself, a video's still, or an icon for files and links. */
import { useState } from "react";
import { useAssetUrl } from "@/lib/assets";
import { Icon } from "@/components/Icon";
import type { LibraryItem } from "@/knowledge/types";
import { videoInfo } from "./files";

export function Thumb({ item, large }: { item: LibraryItem; large?: boolean }) {
  const { url, missing } = useAssetUrl(item.kind === "image" ? `library:${item.id}` : "");
  const still = item.kind === "video" && item.url ? videoInfo(item.url).still : null;
  const src = item.kind === "image" ? url : still;
  const [failed, setFailed] = useState(false);
  if (src && !missing && !failed) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={large ? "lib-img large" : "lib-img"} src={src} alt={item.alt || item.title} loading="lazy" onError={() => setFailed(true)} />;
  }
  return (
    <span className={large ? "lib-icon large" : "lib-icon"} aria-hidden="true">
      <Icon name={item.kind === "link" ? "link" : item.kind} size={large ? 48 : 28} />
      {missing && <span className="small">Not found</span>}
    </span>
  );
}
