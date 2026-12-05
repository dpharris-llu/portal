import type { NextConfig } from "next";

// Static export: the prototype is plain HTML/JS that any hospital server
// (or a laptop with no internet) can serve. See docs/ARCHITECTURE.md.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  reactStrictMode: true,
};

export default nextConfig;
