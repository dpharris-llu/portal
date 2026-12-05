/** Stand-in for "next/navigation" in the demo build. */
import { currentHref, navigate, split } from "./router";

export function useRouter() {
  return {
    push: (href: string) => navigate(href),
    replace: (href: string) => navigate(href),
    back: () => navigate("/"),
    refresh: () => {},
    prefetch: () => {},
  };
}

export function usePathname(): string {
  return split(currentHref()).path;
}

export function useSearchParams(): URLSearchParams {
  return new URLSearchParams(split(currentHref()).query);
}
