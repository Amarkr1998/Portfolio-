import type { Metadata } from "next";
import { socials } from "@/data/portfolio";

export const metadata: Metadata = { title: "Offline", robots: { index: false } };

// sw.js shows this page at the address that failed, so reloading opens the page
// the visitor wanted. Inline, because other scripts may not load offline.
const RELOAD = `if (location.pathname !== "/offline") setInterval(() => fetch("/robots.txt", { cache: "no-store" }).then((r) => r.ok && location.reload(), () => {}), 4000)`;

export default function Offline() {
  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <div className="container-x flex min-h-[70dvh] flex-col justify-center pt-[var(--header-h)]">
        <h1 className="display-lg">You&rsquo;re offline</h1>
        <p className="lede mt-4">This page will load once you reconnect. Amar&rsquo;s email is {socials.emailAddress} and the phone number is {socials.phoneDisplay}.</p>
      </div>
      <script dangerouslySetInnerHTML={{ __html: RELOAD }} />
    </main>
  );
}
