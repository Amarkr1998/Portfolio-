import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SectionHeader from "@/components/home/SectionHeader";
import Terminal from "@/components/home/Terminal";

export default function Explore() {
  return (
    <section id="explore" data-modes="cinematic engineering lite" aria-labelledby="explore-heading" className="section pt-0">
      <div className="container-x">
        <SectionHeader title="Look under the hood" id="explore-heading">
          <p>Two working simulations, and a terminal if you&rsquo;d rather type.</p>
        </SectionHeader>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] lg:gap-14">
          <div className="divide-y divide-line border-y border-line">
            {[
              { href: "/architecture", title: "Architecture explorer", body: "Follow a request through a Java and AI reference system, then take a component down and see what breaks." },
              { href: "/lab", title: "AI engineering lab", body: "Step through eight agent patterns, and try to talk one past its guardrails." },
            ].map((x) => (
              <Link key={x.href} href={x.href} className="group block py-7">
                <h3 className="flex items-center justify-between gap-4 font-display text-2xl font-semibold group-hover:text-accent">
                  {x.title}
                  <ArrowRight size={20} aria-hidden="true" className="shrink-0 transition-transform group-hover:translate-x-1" />
                </h3>
                <p className="mt-2 max-w-[48ch] text-fg-2">{x.body}</p>
              </Link>
            ))}
          </div>
          <Terminal />
        </div>
      </div>
    </section>
  );
}
