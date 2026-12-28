import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Swipe from "@/components/ui/Swipe";
import { LAYERS } from "@/components/world/layers";

// Scrolling through these steps assembles the 3D system behind them.
export default function Approach() {
  return (
    <section id="approach" data-stage="system" aria-labelledby="approach-heading" className="stage">
      <div className="container-x">
        <header className="approach-intro flex max-w-[38rem] flex-col justify-center">
          <h2 id="approach-heading" className="display-2xl">
            How I take AI into an enterprise
          </h2>
          <p className="lede mt-6">
            A model is one layer. The data under it, the Java around it and the people in charge of it decide whether it works. I build from the ground up.
          </p>
        </header>
        <Swipe as="ol" className="steps" label="Layers" names={LAYERS.map((l) => l.name)}>
          {LAYERS.map((l, i) => (
            <li key={l.id} data-layer={i + 1} className="step flex flex-col justify-center" style={{ "--tone": l.tone } as CSSProperties}>
              <div className="step-card">
                <p className="font-display text-lg font-semibold text-[var(--tone)]">{l.name}</p>
                <h3 className="display-lg mt-2">{l.title}</h3>
                <p className="lede mt-4">{l.body}</p>
                <ul className="mt-6 flex flex-wrap gap-2" aria-label={`${l.name} technologies`}>
                  {l.tech.map((t) => (
                    <li key={t} className="chip">
                      {t}
                    </li>
                  ))}
                </ul>
                <Link href={l.href} className="link-u link-u-static mt-6 inline-flex items-center gap-2 self-start font-medium">
                  See it in: {l.proof}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </li>
          ))}
        </Swipe>
      </div>
    </section>
  );
}
