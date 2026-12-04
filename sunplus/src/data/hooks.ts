"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { useApp } from "@/lib/store";
import { SITES, type SiteId } from "@/lib/sites";
import { patients, type Patient } from "./people";

/** Link to a patient's chart. A query parameter (not a path segment) so
 *  patients registered in the browser work in the static export. */
export function chartHref(id: string): string {
  return `/patients/chart/?id=${encodeURIComponent(id)}`;
}

export function mrnPrefix(siteId: string): string {
  return SITES[siteId as SiteId]?.mrnPrefix ?? "EL";
}

/** Synthetic patients for the current site plus any registered on this device. */
export function useAllPatients(): Patient[] {
  const app = useApp();
  const registered = app.list<Patient & { siteId?: string }>("patients");
  return useMemo(
    () => [...registered.filter((p) => p.siteId === app.siteId), ...patients(app.siteId)],
    [registered, app.siteId],
  );
}

export function usePatient(id: string | null | undefined): Patient | undefined {
  const all = useAllPatients();
  return id ? all.find((p) => p.id === id) : undefined;
}

/** Read a query-string parameter (pages render inside a Suspense boundary). */
export function useParam(name: string): string | null {
  return useSearchParams().get(name);
}
