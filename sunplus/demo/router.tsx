/**
 * A tiny in-memory router standing in for Next.js routing in the demo build.
 * The demo is one HTML page, so the current route (path + query) is React
 * state, not the browser URL. That lets it run at any web address.
 */
import { useEffect, useState } from "react";

type Listener = (path: string) => void;
let current = "/";
const listeners = new Set<Listener>();

/** "/patients/chart/?id=p4" -> { path: "/patients/chart/", query: "id=p4" } */
export function split(href: string): { path: string; query: string } {
  const [p, q = ""] = href.split("?");
  const path = p.endsWith("/") ? p : `${p}/`;
  return { path, query: q };
}

export function navigate(href: string) {
  current = href;
  for (const l of listeners) l(href);
  window.scrollTo(0, 0);
}

export function useHref(): string {
  const [href, setHref] = useState(current);
  useEffect(() => {
    listeners.add(setHref);
    return () => {
      listeners.delete(setHref);
    };
  }, []);
  return href;
}

export const currentHref = () => current;
