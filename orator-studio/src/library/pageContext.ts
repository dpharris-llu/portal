"use client";
/**
 * The page being edited, for tools opened from inside it (Find an image's
 * "Suggest comics for this page"): its point and what else it says. Set by
 * the page editor; null elsewhere (the Library), where the author types the
 * point.
 */
import { createContext, useContext } from "react";

export type PageAbout = { point: string; context: string; talk: string };
export const PageContext = createContext<PageAbout | null>(null);
export const usePageAbout = () => useContext(PageContext);
