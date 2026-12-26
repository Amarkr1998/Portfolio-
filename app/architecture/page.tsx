import type { Metadata } from "next";
import ArchitectureExplorer from "@/components/architecture/ArchitectureExplorer";
import LedgerDemo from "@/components/demos/LedgerDemo";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Architecture explorer",
  description: "Follow requests through a Java, Spring Boot and AI reference architecture. Inspect security boundaries and trade-offs, and take components down to see what fails.",
  alternates: { canonical: "/architecture" },
};

export default function ArchitecturePage() {
  return (
    <main id="main-content" tabIndex={-1} className="relative isolate overflow-hidden outline-none">
      <div aria-hidden="true" className="page-art" style={{ backgroundImage: "url(/world/system.webp)" }} />
      <div className="container-x pb-20 pt-[calc(var(--header-h)+3rem)]">
        <header className="flex max-w-[42rem] flex-col justify-center lg:min-h-[24rem]">
        <h1 className="display-2xl">Take a system apart, then break it</h1>
        <p className="lede mt-5">
          This is the shape I reach for when building enterprise Java systems with AI in them. Follow a request, open any component, or take one down. It is a reference design, not a client&rsquo;s system.
        </p>
        </header>
        <section id="explorer" aria-label="Architecture explorer" className="mt-10">
          <ArchitectureExplorer />
        </section>
        <section id="failure" aria-labelledby="failure-h" className="mt-20">
          <h2 id="failure-h" className="display-md">One failure in detail</h2>
          <p className="mt-3 max-w-[62ch] text-fg-2">
            A payment provider can succeed and never reply. <Link href="/work/paynexa" className="link-u link-u-static">PayNexa</Link> treats that as its own state. Make the provider time out, send the request again, then check the provider.
          </p>
          <div className="mt-8"><LedgerDemo /></div>
        </section>
      </div>
    </main>
  );
}
