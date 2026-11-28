import { redirect } from "next/navigation";

/** Discover became the Body of Knowledge (/knowledge); old links, with their search, land there. */
export default async function DiscoverRedirect({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  redirect(q ? `/knowledge?q=${encodeURIComponent(q)}` : "/knowledge");
}
