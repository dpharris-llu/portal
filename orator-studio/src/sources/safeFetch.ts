import "server-only";
/**
 * Fetch a page a person names, safely (the server must not become a way into
 * private networks): https only; the host must resolve to public addresses
 * only, checked again at every redirect (at most 4); at most 3 MB; 12 seconds.
 * Development without a database may also fetch a stand-in page on this
 * computer over http.
 */
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { deployed } from "@/lib/serverAccess";
import { supabaseConfig } from "@/lib/supabase/config";

export class FetchRefused extends Error {}

const MAX_BYTES = 3 * 1024 * 1024;

/** Private, loopback, link-local, carrier-grade NAT, multicast and reserved ranges, IPv4 and IPv6. */
export function isPrivateAddress(ip: string): boolean {
  if (isIP(ip) === 4) {
    const [a, b] = ip.split(".").map(Number);
    return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || (a === 192 && b === 0) || (a === 198 && (b === 18 || b === 19)) || a >= 224;
  }
  const v = ip.toLowerCase();
  if (v.startsWith("::ffff:")) return isPrivateAddress(v.slice(7));
  return v === "::" || v === "::1" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe8") || v.startsWith("fe9") || v.startsWith("fea") || v.startsWith("feb") || v.startsWith("ff");
}

const localTest = (u: URL) => !deployed() && !supabaseConfig() && (u.hostname === "localhost" || u.hostname === "127.0.0.1");

async function check(u: URL) {
  if (localTest(u)) return;
  if (u.protocol !== "https:") throw new FetchRefused("Only https addresses can be read.");
  if (u.username || u.password) throw new FetchRefused("Addresses with a name and password can't be read.");
  const host = u.hostname.replace(/^\[|\]$/g, "");
  const addrs = isIP(host) ? [{ address: host }] : await lookup(host, { all: true }).catch(() => []);
  if (!addrs.length) throw new FetchRefused(`${host} couldn't be found.`);
  if (addrs.some((a) => isPrivateAddress(a.address))) throw new FetchRefused("That address points to a private network, which can't be read.");
}

export async function safeFetchPage(raw: string): Promise<{ url: string; html: string }> {
  let url = new URL(raw);
  for (let hop = 0; hop <= 4; hop++) {
    await check(url);
    const res = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(12_000),
      headers: { "User-Agent": "Mozilla/5.0 (compatible; OratorStudio; +https://orator-studio-dusky.vercel.app)", Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.5" },
    });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      url = new URL(res.headers.get("location")!, url);
      continue;
    }
    if (res.status === 429 || res.status === 403) throw new FetchRefused(`${url.hostname} refuses automated reading (${res.status}). Save the page as a PDF from your browser (Print → Save as PDF) and upload that instead.`);
    if (res.status === 401 || res.status === 402) throw new FetchRefused(`${url.hostname} needs a sign-in or subscription to read this. Save it as a PDF from your browser and upload that instead.`);
    if (!res.ok) throw new FetchRefused(`The page answered ${res.status}${res.statusText ? ` ${res.statusText}` : ""}.`);
    const type = res.headers.get("content-type") ?? "";
    if (/pdf/i.test(type)) throw new FetchRefused("That address is a PDF: download it and use Upload a file instead.");
    if (type && !/html|xml|text\/plain/i.test(type)) throw new FetchRefused("That address isn't a web page.");
    if (Number(res.headers.get("content-length") ?? 0) > MAX_BYTES) throw new FetchRefused("The page is larger than 3 MB.");
    const reader = res.body?.getReader();
    if (!reader) return { url: url.href, html: "" };
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) {
        await reader.cancel();
        throw new FetchRefused("The page is larger than 3 MB.");
      }
      chunks.push(value);
    }
    return { url: url.href, html: new TextDecoder().decode(Buffer.concat(chunks)) };
  }
  throw new FetchRefused("The page redirected too many times.");
}

const MAX_IMAGE_BYTES = 15 * 1024 * 1024;

/**
 * Fetch an image found by an image search (Find an image), with the same
 * protections as a page: https, public addresses only at every redirect,
 * 12 seconds, at most 15 MB, and it must be an image.
 */
export async function safeFetchImage(raw: string): Promise<{ bytes: Buffer; type: string }> {
  let url = new URL(raw);
  for (let hop = 0; hop <= 4; hop++) {
    await check(url);
    const res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(12_000), headers: { "User-Agent": "Mozilla/5.0 (compatible; OratorStudio; +https://orator-studio-dusky.vercel.app)", Accept: "image/*" } });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      url = new URL(res.headers.get("location")!, url);
      continue;
    }
    if (!res.ok) throw new FetchRefused(`The image answered ${res.status}.`);
    const type = (res.headers.get("content-type") ?? "").split(";")[0].trim();
    if (!/^image\/(png|jpeg|gif|webp|svg\+xml)$/i.test(type)) throw new FetchRefused("That address isn't an image.");
    if (Number(res.headers.get("content-length") ?? 0) > MAX_IMAGE_BYTES) throw new FetchRefused("The image is larger than 15 MB.");
    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.byteLength > MAX_IMAGE_BYTES) throw new FetchRefused("The image is larger than 15 MB.");
    return { bytes, type };
  }
  throw new FetchRefused("The image redirected too many times.");
}
