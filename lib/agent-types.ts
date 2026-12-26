// What the assistant's server and its panel say to each other: one JSON event
// per line. No data imports, so either side can use it.
import type { Tier } from "@/data/portfolio";

export type Source = { title: string; href: string };
export type SkillRow = { name: string; tier: Tier | "none"; where: Source[] };

export type Card =
  /** `partial`: only known skills were looked for, so gaps can't be listed. */
  | { kind: "skills"; rows: SkillRow[]; partial?: boolean }
  | { kind: "draft"; subject: string; body: string };

export type Action =
  | { kind: "open"; title: string; href: string }
  | { kind: "link"; title: string; href: string }
  | { kind: "display"; theme?: "dark" | "light"; mode?: "cinematic" | "recruiter" | "engineering" | "lite" };

export type AgentEvent =
  | { t: "step"; id: number; label: string; state: "run" | "done"; detail?: string }
  /** "ai": written by the model. "text": quoted from the portfolio, no model used. */
  | { t: "mode"; v: "ai" | "text" }
  | { t: "text"; v: string }
  | { t: "card"; card: Card }
  | { t: "action"; action: Action }
  | { t: "end"; sources: Source[]; followUps: string[]; error?: "timeout" | "empty" | "filtered"; note?: "length" | "timeout" };
