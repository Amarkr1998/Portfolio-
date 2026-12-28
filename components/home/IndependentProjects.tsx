import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { githubProfile, independentProjects, independentStudies, repoUrl } from "@/data/portfolio";
import { getRepoActivity } from "@/lib/github";
import { GithubIcon } from "@/components/ui/icons";
import SectionHeader from "@/components/home/SectionHeader";
import FlowStrip from "@/components/work/FlowStrip";
import ShowMore from "@/components/ui/ShowMore";
import Swipe from "@/components/ui/Swipe";
import TechChip from "@/components/ui/TechChip";

const featured = independentProjects.filter((p) => p.featured);
const more = independentProjects.filter((p) => !p.featured);
const TONE: Record<string, string> = { "agentshield-ai": "var(--accent-2)", paynexa: "var(--ember)" };

export default async function IndependentProjects() {
  const activity = await getRepoActivity();
  const updated = (repo: string) => (activity?.[repo] ? `Updated ${activity[repo]}` : "View repository");
  return (
    <section id="projects" aria-labelledby="projects-heading" className="section pt-0">
      <div className="container-x">
        <SectionHeader title="Independent projects" id="projects-heading">
          <p>Self-directed work, separate from client and employer projects. Each one says plainly what works and what doesn&rsquo;t yet.</p>
        </SectionHeader>

        <div className="space-y-6">
          {independentStudies.map((c) => (
            <article key={c.slug} aria-labelledby={`own-${c.slug}`} className="feature on-dark reveal" style={{ "--tone": TONE[c.slug] } as CSSProperties}>
              <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
                <div>
                  <h3 id={`own-${c.slug}`} className="display-xl">
                    {c.title}
                  </h3>
                  <p className="mt-3 text-xl text-[var(--tone)]">{c.kind}</p>
                  <Link href={`/work/${c.slug}`} className="btn btn-primary mt-8">
                    {c.short} case study
                    <ArrowRight size={18} className="icon-nudge-x" aria-hidden="true" />
                  </Link>
                </div>
                <div>
                  <p className="text-lg leading-relaxed text-fg">{c.overview.contribution}</p>
                  <p className="mt-5 text-fg-2">
                    <strong className="font-semibold text-fg">{c.status.label}.</strong> {c.status.body}
                  </p>
                </div>
              </div>
              <FlowStrip name={c.title} nodes={c.flow.nodes} />
            </article>
          ))}
        </div>

        <div className="mt-6">
        <Swipe className="lg:grid-cols-3" label="More projects" names={featured.map((p) => p.title)}>
          {featured.map((p) => (
            <li key={p.repo} className="reveal">
              <a href={repoUrl(p.repo)} target="_blank" rel="noopener noreferrer" className="panel card-lift group flex h-full flex-col p-6 sm:p-7">
                <span className="flex items-start justify-between gap-4 font-display text-2xl font-semibold text-fg group-hover:text-accent">
                  {p.title}
                  <ArrowUpRight size={22} aria-hidden="true" className="mt-1 shrink-0" />
                </span>
                <span className="mt-4 flex-1 text-fg-2">{p.summary}</span>
                {p.note && <span className="mt-3 text-sm text-fg-2">{p.note}</span>}
                <span className="mt-6 flex flex-wrap gap-2">
                  {p.stack.slice(0, 5).map((t) => (
                    <TechChip key={t} name={t} as="span" />
                  ))}
                </span>
                <span className="mt-6 inline-flex items-center gap-2 text-sm text-fg-2">
                  <GithubIcon size={16} />
                  {updated(p.repo)}
                  <span className="sr-only">(opens in a new tab)</span>
                </span>
              </a>
            </li>
          ))}
        </Swipe>
        </div>

        <div className="mt-14 lg:mt-20 flex flex-wrap items-baseline justify-between gap-4">
          <h3 className="display-md">More on GitHub</h3>
          <a href={githubProfile} target="_blank" rel="noopener noreferrer" className="link-u link-u-static inline-flex items-center gap-2 font-medium">
            <GithubIcon size={18} /> All repositories
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
        <ShowMore label={`Show all ${more.length}`} className="mt-6 grid border-t border-line-strong lg:grid-cols-2 lg:gap-x-14">
          {more.map((p) => (
            <li key={p.repo} className="border-b border-line">
              <a href={repoUrl(p.repo)} target="_blank" rel="noopener noreferrer" className="group block py-5 lg:py-7">
                <span className="flex items-baseline justify-between gap-4">
                  <span className="font-display text-xl font-semibold text-fg group-hover:text-accent">{p.title}</span>
                  <span className="text-sm text-fg-2">{p.domain}</span>
                </span>
                <span className="mt-2 block text-fg-2">
                  {p.summary} {p.note}
                </span>
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ShowMore>
      </div>
    </section>
  );
}
