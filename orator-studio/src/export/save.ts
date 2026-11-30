"use client";
/**
 * Save as PowerPoint, in the browser: fetch the images the pages use (from
 * your Library, this browser, or the web), make QR codes for links, write the
 * file (export/pptx.ts) and download it. Nothing is sent anywhere.
 */
import QRCode from "qrcode";
import type { Deck } from "@/model/types";
import { getTheme } from "@/theme/llu";
import { getAsset } from "@/lib/assets";
import { browserSupabase } from "@/lib/supabase/client";
import { knowledge } from "@/knowledge/client";
import { assetsOf, buildPptx, fileNameFor, type ExportReport, type ImageData } from "./pptx";

const BUCKET = "library";

async function blobOf(src: string): Promise<Blob | null> {
  if (src.startsWith("data:")) return (await fetch(src)).blob();
  if (src.startsWith("asset:")) return getAsset(src.slice(6));
  if (src.startsWith("library:")) {
    const [item] = await knowledge().db.select("library_items", { id: src.slice(8) });
    if (!item) return null;
    if (!item.storage_path) return item.url ? blobOf(item.url) : null;
    if (item.storage_path.startsWith("local:")) return getAsset(item.storage_path.slice(6));
    const sb = browserSupabase();
    if (!sb) return null;
    const { data } = await sb.storage.from(BUCKET).download(item.storage_path);
    return data ?? null;
  }
  // A web address: works when the site allows it to be fetched from here.
  const r = await fetch(src, { mode: "cors" });
  return r.ok ? r.blob() : null;
}

const dataUrl = (b: Blob) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = () => rej(r.error);
    r.readAsDataURL(b);
  });

/** An image as PowerPoint takes it: PNG or JPEG data, with its size. SVG and WebP are drawn to PNG first. */
async function imageData(src: string): Promise<ImageData | null> {
  const blob = await blobOf(src);
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error("unreadable image"));
      i.src = url;
    });
    const width = img.naturalWidth || 800;
    const height = img.naturalHeight || 600;
    if (/^image\/(png|jpeg|gif)$/.test(blob.type)) return { data: await dataUrl(blob), width, height };
    const scale = Math.min(1, 1920 / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return { data: canvas.toDataURL("image/png"), width, height };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Write the presentation as a PowerPoint file and download it. */
export async function savePptx(deck: Deck, onProgress?: (msg: string) => void): Promise<ExportReport> {
  const { images: srcs, links } = assetsOf(deck);
  const images: Record<string, ImageData | null> = {};
  let n = 0;
  for (const src of srcs) {
    onProgress?.(`Gathering images (${++n} of ${srcs.length})…`);
    images[src] = await imageData(src).catch(() => null);
  }
  const qr: Record<string, string> = {};
  for (const url of links) qr[url] = await QRCode.toDataURL(url, { margin: 1, width: 400, errorCorrectionLevel: "M" }).catch(() => "");
  onProgress?.("Writing the PowerPoint…");
  const { default: PptxGenJS } = await import("pptxgenjs");
  const p = new PptxGenJS();
  const report = buildPptx(p, { deck, theme: getTheme(deck.meta.themeId ?? "llu"), images, qr });
  await p.writeFile({ fileName: fileNameFor(deck.meta.title) });
  return report;
}
