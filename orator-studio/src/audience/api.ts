/** Request schemas for the live audience API. */
import { z } from "zod";

export const Device = z.string().regex(/^[A-Za-z0-9_-]{8,64}$/);

export const PollSpecSchema = z.object({
  blockId: z.string().min(1).max(64),
  kind: z.enum(["choice", "rating", "ranking", "text", "wordcloud"]),
  question: z.string().max(300),
  options: z.array(z.string().max(120)).max(12),
  scale: z.number().int().min(2).max(10).optional(),
  caption: z.boolean().optional(),
  multi: z.boolean().optional(),
});

export const HostAction = z.discriminatedUnion("type", [
  z.object({ type: z.literal("openPoll"), spec: PollSpecSchema }),
  z.object({ type: z.literal("closePoll") }),
  z.object({ type: z.literal("moderateQuestion"), questionId: z.string(), status: z.enum(["pending", "approved", "dismissed", "answered"]) }),
  z.object({ type: z.literal("moderateText"), blockId: z.string(), device: Device, status: z.enum(["pending", "approved", "rejected"]) }),
  z.object({ type: z.literal("approveUnflagged"), blockId: z.string() }),
  z.object({ type: z.literal("setLocked"), locked: z.boolean() }),
  z.object({ type: z.literal("setQa"), open: z.boolean() }),
  z.object({ type: z.literal("results"), blockId: z.string().min(1).max(64).nullable() }),
  z.object({ type: z.literal("end") }),
  z.object({
    type: z.literal("materials"),
    materials: z.array(z.object({ title: z.string().max(200), kind: z.enum(["image", "file", "link", "video"]), url: z.string().url().max(4000).refine((u) => /^https?:\/\//.test(u)) })).max(40),
  }),
  z.object({
    type: z.literal("page"),
    page: z.object({ id: z.string().max(64).optional(), headline: z.string().max(300), number: z.number().int().min(1).max(999), total: z.number().int().min(1).max(999) }).nullable(),
  }),
  z.object({
    type: z.literal("reveal"),
    reveal: z.object({ blockId: z.string().min(1).max(64), question: z.string().max(300), options: z.array(z.string().max(120)).max(12), correct: z.number().int().min(0).max(11), explanation: z.string().max(600) }).nullable(),
  }),
]);
export type HostAction = z.infer<typeof HostAction>;

export const Answer = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("choice"), option: z.number().int() }),
  z.object({ kind: z.literal("choices"), options: z.array(z.number().int()).min(1).max(12) }),
  z.object({ kind: z.literal("rating"), value: z.number().int() }),
  z.object({ kind: z.literal("ranking"), order: z.array(z.number().int()).max(12) }),
  z.object({ kind: z.literal("text"), text: z.string().max(1000) }),
]);

export const ParticipantAction = z.discriminatedUnion("type", [
  z.object({ type: z.literal("respond"), blockId: z.string().max(64), answer: Answer }),
  z.object({ type: z.literal("ask"), text: z.string().max(1000), page: z.object({ id: z.string().max(80), number: z.number().int().min(1).max(999), headline: z.string().max(300) }).nullable().optional() }),
  z.object({ type: z.literal("vote"), questionId: z.string().max(64) }),
]);
export type ParticipantAction = z.infer<typeof ParticipantAction>;
