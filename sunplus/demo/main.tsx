/**
 * SunPlus demo: the prototype's own screens in one self-contained HTML page,
 * so it can be shared as a link with nothing to install. Data stays in the
 * viewer's browser, as in the full prototype.
 */
import { createRoot } from "react-dom/client";
import type { ComponentType } from "react";
import "../src/app/globals.css";
import { AppProvider } from "../src/lib/store";
import { Shell } from "../src/components/Shell";
import { navigate, split, useHref } from "./router";

// Every screen, keyed by its route: "../src/app/patients/chart/page.tsx" -> "/patients/chart/".
const modules = import.meta.glob<{ default: ComponentType }>("../src/app/**/page.tsx", { eager: true });
const routes = new Map<string, ComponentType>();
for (const [file, mod] of Object.entries(modules)) {
  const route = file.replace("../src/app", "").replace(/page\.tsx$/, "");
  routes.set(route, mod.default);
}
const Home = routes.get("/")!;

// A shared page cannot install the offline service worker; skip registering it.
try {
  if (navigator.serviceWorker) navigator.serviceWorker.register = () => Promise.reject(new Error("not in demo"));
} catch {
  /* read-only in some browsers: the registration simply fails, which is harmless */
}

// Plain <a href="/..."> links inside the app also navigate in memory.
document.addEventListener("click", (e) => {
  const a = (e.target as HTMLElement).closest?.("a");
  const href = a?.getAttribute("href");
  if (!a || !href || !href.startsWith("/") || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  navigate(href);
});

function App() {
  const href = useHref();
  const Page = routes.get(split(href).path) ?? Home;
  return (
    <AppProvider>
      <Shell>
        <Page key={href} />
      </Shell>
    </AppProvider>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
