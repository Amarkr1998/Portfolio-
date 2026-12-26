"use client";

import { socials } from "@/data/portfolio";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <div className="container-x flex min-h-[70dvh] flex-col justify-center pt-[var(--header-h)]">
        <h1 className="display-lg">This page didn&rsquo;t load</h1>
        <p className="lede mt-4">Try again. The resume and email below work either way.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className="btn btn-primary">Try again</button>
          <a href={socials.resumeFile} className="btn btn-secondary">Resume (PDF)</a>
          <a href={socials.email} className="btn btn-secondary">Email</a>
        </div>
      </div>
    </main>
  );
}
