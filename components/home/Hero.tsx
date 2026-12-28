import type { CSSProperties } from "react";
import { ArrowDown, Download } from "lucide-react";
import { hero, profile, socials } from "@/data/portfolio";
import { GithubIcon, LinkedinIcon } from "@/components/ui/icons";

const at = (ms: number) => ({ "--at": ms }) as CSSProperties;

export default function Hero() {
  return (
    <section id="top" data-stage="core" aria-labelledby="hero-heading" className="hero stage flex flex-col">
      <div className="container-x flex flex-1 flex-col sheet pb-4 lg:justify-center lg:pb-10 lg:pt-[calc(var(--header-h)+2rem)]">
        <div className="max-w-[45rem]">
          <h1 id="hero-heading">
            <span className="intro-in block font-display text-2xl font-medium sm:text-3xl" style={at(500)}>
              {profile.name}
            </span>
            <span className="intro-in mt-2 block font-display text-[clamp(2.25rem,0.9rem+7.8vw,6rem)] sm:mt-4 font-semibold leading-[0.98] tracking-[-0.04em] lg:text-[clamp(3.25rem,-1rem+6.6vw,6rem)]" style={at(1500)}>
              {hero.headline}
            </span>
          </h1>
          <p className="intro-in mt-4 max-w-[34ch] text-lg leading-normal text-fg-2 sm:mt-7 sm:text-2xl sm:leading-normal" style={at(2300)}>
            {hero.supporting}
          </p>

          <div className="intro-in mt-6 flex flex-wrap items-center gap-3 sm:mt-9" style={at(3000)}>
            <a href="#work" className="btn btn-primary max-sm:flex-1 max-sm:px-3">
              Explore projects
              <ArrowDown size={18} className="icon-nudge-y" aria-hidden="true" />
            </a>
            <a href={socials.resumeFile} download="Amar_Kumar_Resume.pdf" aria-label="Download resume" className="btn btn-secondary max-sm:flex-1 max-sm:px-3">
              <Download size={18} aria-hidden="true" />
              <span className="sm:hidden">Resume</span>
              <span className="max-sm:hidden">Download resume</span>
            </a>
            <span className="flex gap-1 max-sm:hidden">
              <a href={socials.github} target="_blank" rel="noopener noreferrer" className="icon-btn h-12 w-12" aria-label="GitHub (opens in a new tab)">
                <GithubIcon size={22} />
              </a>
              <a href={socials.linkedin} target="_blank" rel="noopener noreferrer" className="icon-btn h-12 w-12" aria-label="LinkedIn (opens in a new tab)">
                <LinkedinIcon size={22} />
              </a>
            </span>
          </div>

          <dl className="hero-facts intro-in mt-12 grid gap-x-8 gap-y-4 border-t border-line-strong pt-6 sm:grid-cols-3" style={at(3300)}>
            {hero.facts.map((f) => (
              <div key={f.label}>
                <dt className="text-sm text-fg-2">{f.label}</dt>
                <dd className="mt-1 font-medium leading-snug text-fg">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
