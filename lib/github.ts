import { githubProfile } from "@/data/portfolio";

// When each public repository last changed. Refreshed daily on the server, so
// visitors never contact GitHub. Returns null on any failure: the project
// list doesn't depend on it.
export async function getRepoActivity(): Promise<Record<string, string> | null> {
  try {
    const user = githubProfile.split("/").pop();
    const res = await fetch(`https://api.github.com/users/${user}/repos?per_page=100`, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: 86_400 },
      signal: AbortSignal.timeout(5_000),
    });
    if (!res.ok) return null;
    const repos: { name: string; pushed_at: string }[] = await res.json();
    return Object.fromEntries(repos.map((r) => [r.name, new Date(r.pushed_at).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" })]));
  } catch {
    return null;
  }
}
