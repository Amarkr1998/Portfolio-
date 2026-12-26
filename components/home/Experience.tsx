import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { experience } from "@/data/portfolio";
import TechChip from "@/components/ui/TechChip";

const TONES = ["var(--ember)", "var(--accent)"];

export default function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-heading">
      <div data-stage="helix" className="stage chapter flex lg:items-center">
        <div className="container-x sheet pb-16 lg:pb-0">
          <div className="max-w-[38rem]">
            <h2 id="experience-heading" className="display-2xl">
              Experience
            </h2>
            <p className="lede mt-6">Enterprise Java, reporting APIs, application security and AI-assisted workflows since May 2024.</p>
            <ol className="mt-10">
              {experience.map((job, i) => (
                <li key={job.id} className="border-t border-line-strong py-5" style={{ "--tone": TONES[i % 2] } as CSSProperties}>
                  <a href={`#job-${job.id}`} className="group grid gap-x-6 gap-y-1 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline">
                    <span className="font-display text-2xl font-semibold group-hover:text-[var(--tone)]">{job.company}</span>
                    <span className="text-[var(--tone)]">{job.period}</span>
                    <span className="text-lg text-fg-2">{job.role}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      <div className="slab">
        <div className="container-x space-y-20 py-[var(--section-y)] lg:space-y-28">
          {experience.map((job, i) => (
            <article key={job.id} aria-labelledby={`job-${job.id}`} style={{ "--tone": TONES[i % 2] } as CSSProperties}>
              <header className="reveal grid gap-6 border-t-2 border-[var(--tone)] pt-7 lg:grid-cols-2 lg:gap-14">
                <div>
                  <h3 id={`job-${job.id}`} className="display-lg">
                    {job.company}
                  </h3>
                  <p className="mt-3 text-xl text-fg">{job.role}</p>
                  <p className="mt-1 text-fg-2">
                    {job.period}, {job.location}
                  </p>
                </div>
                <div className="lg:pt-2">
                  <p className="text-xl leading-relaxed text-fg">{job.summary}</p>
                  {job.context && <p className="mt-3 text-fg-2">{job.context}</p>}
                </div>
              </header>
              <div className="mt-10 grid items-start gap-6 lg:grid-cols-2">
                {job.groups.map((group, gi) => (
                  <div key={group.label} className="space-y-6">
                  <section className="panel reveal flex flex-col p-6 sm:p-8">
                    <h4 className="font-display text-xl font-semibold">{group.label}</h4>
                    <ul className="mt-5 flex-1 space-y-4">
                      {group.points.map((p) => (
                        <li key={p} className="flex gap-3.5 text-fg-2">
                          <span aria-hidden="true" className="mt-[0.62em] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--tone)]" />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                    {group.caseStudy && (
                      <Link href={`/work/${group.caseStudy}`} className="link-u link-u-static mt-7 inline-flex items-center gap-2 self-start font-medium">
                        Read the case study
                        <span className="sr-only">: {group.label}</span>
                        <ArrowRight size={16} aria-hidden="true" />
                      </Link>
                    )}
                  </section>
                  {gi === job.groups.length - 1 && (
                    <ul className="flex flex-wrap gap-2" aria-label={`Technologies at ${job.company}`}>
                      {job.stack.map((t) => (
                        <TechChip key={t} name={t} />
                      ))}
                    </ul>
                  )}
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
