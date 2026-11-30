import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { guard, explain } from "@/ai/server-claude";
import { ChatRequest, chatSystem } from "@/ai/chat";
import { HAIKU, SONNET } from "@/ai/models";
import { summarize } from "@/ai/pricing";
import { recordUsage } from "@/ai/usage";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

/**
 * Ask AI: the answer streams back as plain text while Claude writes it.
 * The model used comes first, on a line of its own ("model: …"), so the
 * drawer can show it. Recorded on the Usage page as "chat".
 */
export async function POST(request: Request) {
  const blocked = await guard();
  if (blocked) return blocked;
  const parsed = ChatRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Ask a question first." }, { status: 400 });
  const { messages, context, strong } = parsed.data;
  const model = strong ? process.env.CHAT_STRONG_MODEL || SONNET : process.env.CHAT_MODEL || HAIKU;
  const started = Date.now();
  const client = new Anthropic();
  const encoder = new TextEncoder();

  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(encoder.encode(`model: ${model}\n`));
      try {
        const stream = client.messages.stream({ model, max_tokens: 4000, system: chatSystem(context), messages });
        stream.on("text", (t) => controller.enqueue(encoder.encode(t)));
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") controller.enqueue(encoder.encode("\n\n(The AI declined to answer this.)"));
        if (final.stop_reason === "max_tokens") controller.enqueue(encoder.encode("\n\n(The answer was cut short. Ask it to continue.)"));
        await recordUsage({ task: strong ? "chat_strong" : "chat", status: final.stop_reason === "refusal" ? "refused" : "ok", latencyMs: Date.now() - started, requestId: stream.request_id ?? null, summary: summarize(model, final.model, final.usage) });
      } catch (e) {
        await recordUsage({ task: strong ? "chat_strong" : "chat", status: "error", latencyMs: Date.now() - started, requestId: (e as { requestID?: string }).requestID ?? null, error: explain(e) });
        controller.enqueue(encoder.encode(`\n\n(${e instanceof Anthropic.RateLimitError ? "The AI is busy. Try again shortly." : explain(e)})`));
      } finally {
        controller.close();
      }
    },
  });
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" } });
}
