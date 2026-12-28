import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCaseStudy, professionalStudies } from "@/data/portfolio";
import SectionHeader from "@/components/home/SectionHeader";
import EnterpriseHub from "@/components/home/EnterpriseHub";
import Tilt from "@/components/ui/Tilt";
import { CredPreview } from "@/components/work/Previews";
import TechChip from "@/components/ui/TechChip";

export default function SelectedWork() {
  const cred = getCaseStudy("credassist360")!;

  return (
    <section id="work" aria-labelledby="work-heading" className="section">
      <div className="container-x">
        <SectionHeader title="Five projects for one enterprise client" id="work-heading">
          <p>
            At Calance I work on ESIC, ESIS, DIPAM, AIAHL and CIL for UTIITSL. Everything shown here is conceptual or synthetic: no client screens, data or endpoints.
          </p>
        </SectionHeader>

        <EnterpriseHub />

        <article
          aria-labelledby="study-cred"
          className="reveal mt-16 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-16"
        >
          <div>
            <h3 id="study-cred" className="display-md">
              {cred.title}
            </h3>
            <p className="mt-1.5 text-fg-2">
              {cred.kind}. Built at {cred.employer}
            </p>
            <p className="mt-5 text-fg-2">{cred.overview.problem}</p>
            <p className="mt-3 text-fg-2">{cred.overview.contribution}</p>
            <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="CredAssist360 technologies">
              {cred.stack.map((t) => (
                <TechChip key={t} name={t} />
              ))}
            </ul>
            <Link href="/work/credassist360" className="btn btn-secondary mt-8">
              CredAssist360 case study
              <ArrowRight size={16} className="icon-nudge-x" aria-hidden="true" />
            </Link>
          </div>
          <Tilt>
            <CredPreview />
          </Tilt>
        </article>

        {/* Engineering mode puts the decisions on the page. */}
        <div data-modes="engineering" className="mt-16">
          <h3 className="display-md">Problems and how they were handled</h3>
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {professionalStudies.flatMap((c) =>
              (c.challenges ?? []).map((x) => (
                <div key={x.challenge} className="grid gap-2 py-5 md:grid-cols-[9rem_minmax(0,1fr)_minmax(0,1fr)] md:gap-8">
                  <dt className="contents">
                    <span className="text-fg-3">{c.short}</span>
                    <span className="font-medium text-fg">{x.challenge}</span>
                  </dt>
                  <dd className="text-fg-2">{x.solution}</dd>
                </div>
              ))
            )}
          </dl>
        </div>
      </div>
    </section>
  );
}
