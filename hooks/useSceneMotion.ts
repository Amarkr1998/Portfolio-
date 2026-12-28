"use client";

import { useSyncExternalStore } from "react";
import { MOTION_STORAGE_KEY } from "@/lib/init-scripts";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const listeners = new Set<() => void>();
let on: boolean | undefined;

function read() {
  if (on === undefined) {
    try {
      on = localStorage.getItem(MOTION_STORAGE_KEY) === "on";
    } catch {
      on = false;
    }
  }
  return on;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function turnOnSceneMotion() {
  on = true;
  try {
    localStorage.setItem(MOTION_STORAGE_KEY, "on");
  } catch {}
  listeners.forEach((l) => l());
}

/**
 * True when the 3D should stand still. Many phones ask for reduced motion by
 * themselves while battery saver is on, so a visitor can choose to turn the 3D
 * on. Everything else on the page keeps following the system setting.
 */
export function useStillScenes() {
  const reduced = useReducedMotion();
  const chosen = useSyncExternalStore(subscribe, read, () => false);
  return reduced && !chosen;
}
