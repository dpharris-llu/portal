import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/source-serif-4";
import "./globals.css";
import { TopicDrawerProvider } from "@/components/TopicDrawer";
import { AskClaudeProvider } from "@/components/AskClaude";
import { BusyMarks } from "@/components/BusyMarks";

export const metadata: Metadata = {
  title: "OratorStudio",
  description: "Ideas first. Slides follow. Create, present and engage.",
};

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" as const };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AskClaudeProvider>
          <TopicDrawerProvider>{children}</TopicDrawerProvider>
        </AskClaudeProvider>
        <BusyMarks />
      </body>
    </html>
  );
}
