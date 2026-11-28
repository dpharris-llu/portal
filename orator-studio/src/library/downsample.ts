"use client";
/**
 * Every image is brought to projector quality before it's stored (product
 * owner, November 28, 2026): at most 1920 pixels on its long side, the width
 * of a full-HD projector, so a full-screen image is shown pixel for pixel.
 * Print-quality originals are never kept.
 *
 * Photos are saved as JPEG at high quality; graphics with transparency (PNG,
 * WebP with an alpha channel) stay PNG so edges and see-through backgrounds
 * survive. Every image is re-saved, even one already small enough, which
 * removes hidden details such as the GPS location a phone records. SVG and
 * animated GIF are kept as they are.
 */

export const MAX_EDGE = 1920;
const JPEG_QUALITY = 0.86;

/** The size to save at: the long side at most MAX_EDGE, the shape kept. */
export function projectorSize(width: number, height: number, max = MAX_EDGE): { width: number; height: number; scaled: boolean } {
  const long = Math.max(width, height);
  if (long <= max) return { width, height, scaled: false };
  const f = max / long;
  return { width: Math.round(width * f), height: Math.round(height * f), scaled: true };
}

/**
 * What to save as: a PNG stays PNG (screenshots, diagrams, logos: crisp text
 * and edges) and anything with transparency becomes PNG; photos become JPEG.
 */
export const outputType = (inputType: string, hasAlpha: boolean): "image/png" | "image/jpeg" => (/png/.test(inputType) || (hasAlpha && /webp|avif/.test(inputType)) ? "image/png" : "image/jpeg");
/** A PNG this large with no transparency is really a photo: saved as JPEG instead. */
export const PNG_PHOTO_BYTES = 2 * 1024 * 1024;

/** Formats left as they are: drawings that scale (SVG) and animations (GIF). */
export const keptAsIs = (type: string) => /svg|gif/.test(type);

const rename = (name: string, type: string) => name.replace(/\.[a-z0-9]+$/i, "") + (type === "image/png" ? ".png" : ".jpg");

/** True when any pixel is less than fully opaque (sampled, for speed). */
function hasTransparency(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, w: number, h: number): boolean {
  const data = ctx.getImageData(0, 0, w, h).data;
  const step = Math.max(4, Math.floor(data.length / 4 / 200000) * 4);
  for (let i = 3; i < data.length; i += step) if (data[i] < 255) return true;
  return false;
}

/**
 * The image at projector quality. Throws a plain reason for formats browsers
 * can't show (such as HEIC from an iPhone: export it as JPEG first).
 */
export async function toProjectorQuality(file: File): Promise<{ file: File; width: number; height: number }> {
  if (keptAsIs(file.type)) {
    const bmp = await createImageBitmap(file).catch(() => null);
    const size = bmp ? { width: bmp.width, height: bmp.height } : { width: 0, height: 0 };
    bmp?.close();
    return { file, ...size };
  }
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(/heic|heif/i.test(file.type) || /\.hei[cf]$/i.test(file.name) ? "iPhone photos in HEIC format can't be shown in browsers: share or export it as JPEG, then add it." : `${file.name} couldn't be read as an image.`);
  }
  const { width, height } = projectorSize(bmp.width, bmp.height);
  const canvas = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(width, height) : Object.assign(document.createElement("canvas"), { width, height });
  const ctx = canvas.getContext("2d") as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
  if (!ctx) {
    bmp.close();
    return { file, width: bmp.width, height: bmp.height };
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bmp, 0, 0, width, height);
  bmp.close();
  const alpha = /png|webp|gif|avif/.test(file.type) && hasTransparency(ctx, width, height);
  const encode = (type: "image/png" | "image/jpeg") =>
    canvas instanceof HTMLCanvasElement
      ? new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("The image couldn't be saved."))), type, JPEG_QUALITY))
      : (canvas as OffscreenCanvas).convertToBlob({ type, quality: JPEG_QUALITY });
  let type = outputType(file.type, alpha);
  let blob = type === "image/png" ? await encode("image/png") : null;
  if (!blob || (blob.size > PNG_PHOTO_BYTES && !alpha)) {
    // A JPEG has no transparency: whatever was see-through becomes white, not black.
    ctx.globalCompositeOperation = "destination-over";
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    type = "image/jpeg";
    blob = await encode(type);
  }
  return { file: new File([blob], rename(file.name, type), { type }), width, height };
}
