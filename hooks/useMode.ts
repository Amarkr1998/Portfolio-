"use client";

import { useCallback, useSyncExternalStore } from "react";
import { MODE_STORAGE_KEY } from "@/lib/init-scripts";

export type Mode = "cinematic" | "recruiter" | "engineering" | "lite";

export const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: "cinematic", label: "Cinematic", hint: "3D scenes and motion" },
  { id: "recruiter", label: "Recruiter", hint: "Summary, resume and contact first" },
  { id: "engineering", label: "Engineering", hint: "Architecture and design decisions" },
  { id: "lite", label: "Lite", hint: "No 3D or motion" },
];

function read(): Mode {
  return (document.documentElement.getAttribute("data-mode") as Mode | null) ?? "cinematic";
}

function subscribe(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
  return () => observer.disconnect();
}

// Sections come and go between modes, so hold on to whatever the visitor was
// reading: the last section above the fold line that exists in both modes.
export function applyMode(mode: Mode) {
  const sections = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"));
  const before = sections
    .filter((el) => el.offsetParent !== null && el.getBoundingClientRect().top < window.innerHeight * 0.4)
    .map((el) => ({ el, top: el.getBoundingClientRect().top }))
    .reverse();

  document.documentElement.setAttribute("data-mode", mode);
  document.documentElement.removeAttribute("data-intro");
  try {
    window.localStorage.setItem(MODE_STORAGE_KEY, mode);
  } catch {
    // Storage can be unavailable; the switch still applies.
  }

  const anchor = before.find(({ el }) => el.offsetParent !== null);
  if (anchor) {
    // A section scrolled deep into may now be shorter; never land past its end.
    const now = anchor.el.getBoundingClientRect();
    const target = Math.max(anchor.top, -now.height + window.innerHeight * 0.5);
    window.scrollBy({ top: now.top - target, behavior: "instant" });
  }
}

export function useMode() {
  const mode = useSyncExternalStore<Mode>(subscribe, read, () => "cinematic");
  const setMode = useCallback((next: Mode) => applyMode(next), []);
  return { mode, setMode, scenes: mode === "cinematic" || mode === "engineering" };
}
