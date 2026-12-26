// Best-effort in-memory rate limiter. Resets on server restart and is
// per-instance only (not shared across serverless replicas), but still
// blocks the common case of a single client hammering the endpoint.
const WINDOW_MS = 5 * 60 * 1000;
const MAX_REQUESTS = 30;

const hits = new Map<string, { count: number; resetAt: number }>();

// Bound memory: if the map grows large, drop expired entries.
function sweep(now: number) {
  if (hits.size < 500) return;
  for (const [key, entry] of hits) {
    if (entry.resetAt <= now) hits.delete(key);
  }
}

export function checkRateLimit(key: string): { allowed: boolean; retryAfterSeconds?: number } {
  const now = Date.now();
  sweep(now);

  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true };
  }

  if (entry.count >= MAX_REQUESTS) {
    return { allowed: false, retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000) };
  }

  entry.count += 1;
  return { allowed: true };
}

// Ceiling on model calls per instance per day, so abuse can't run up a bill.
// Past it the assistant quotes the portfolio instead of calling the model.
const DAILY_LIMIT = Number(process.env.AI_DAILY_REQUEST_LIMIT) || 500;
let day = "";
let used = 0;

export function takeDailyBudget(): boolean {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    used = 0;
  }
  if (used >= DAILY_LIMIT) return false;
  used += 1;
  return true;
}
