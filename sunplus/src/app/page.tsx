"use client";
import { useApp } from "@/lib/store";
import { Screen } from "@/components/ui";
export default function Home() {
  const app = useApp();
  return <Screen area="home" title={app.t("nav.home")}>…</Screen>;
}
