import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Mail } from "lucide-react";
import { caseStudies, getCaseStudy, socials } from "@/data/portfolio";
import FlowDiagram from "@/components/work/FlowDiagram";
import { CredPreview } from "@/components/work/Previews";
import EsicDemo from "@/components/demos/EsicDemo";
import EsisDemo from "@/components/demos/EsisDemo";
import PolicyDemo from "@/components/demos/PolicyDemo";
import LedgerDemo from "@/components/demos/LedgerDemo";
import { SITE_URL } from "@/lib/site";
import { EmailLink } from "@/components/ui/ContactActions";
import TechChip from "@/components/ui/TechChip";

export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) return {};
  const description = `${study.kind} — ${study.overview.contribution}`;
  return {
    title: `${study.title} case study`,
    description,
    alternates: { canonical: `/work/${study.slug}` },
    openGraph: { type: "article", url: `/work/${study.slug}`, title: `${study.title} — case study by Amar Kumar`, description },
    twitter: { card: "summary_large_image", title: `${study.title} — case study`, description },
  };
}

const DEMOS = { esic: EsicDemo, esis: EsisDemo, credassist: CredPreview, policy: PolicyDemo, ledger: LedgerDemo };

function Block({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="reveal border-t border-line py-10 first:border-t-0 first:pt-0 sm:py-12">
      <h2 id={`${id}-h`} className="font-display text-2xl font-semibold tracking-tight sm:text-[1.75rem]">
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((t) => (
        <li key={t} className="flex gap-3 text-fg-2">
          <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-[var(--tone)]" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) notFound();

  const idx = caseStudies.findIndex((c) => c.slug === study.slug);
  const next = caseStudies[(idx + 1) % caseStudies.length];
  const independent = study.category === "independent";
  const Demo = study.demo ? DEMOS[study.demo] : null;
  const sections = [
    { id: "context", label: "Context" },
    ...(Demo ? [{ id: "demo", label: "Interactive view" }] : []),
    { id: "problem", label: "Problem" },
    { id: "workflows", label: "What it does" },
    { id: "contribution", label: "My contribution" },
    { id: "architecture", label: "Architecture" },
    ...(study.security ? [{ id: "security", label: "Security" }] : []),
    ...(study.challenges ? [{ id: "challenges", label: "Challenges" }] : []),
    ...(study.deployment ? [{ id: "deployment", label: "Deployment" }] : []),
    { id: "outcomes", label: "Outcomes" },
    ...(study.planned ? [{ id: "planned", label: "Not built yet" }] : []),
    ...(study.lessons ? [{ id: "lessons", label: "Lessons" }] : []),
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `${study.title}: ${study.kind}`,
    description: study.overview.contribution,
    url: `${SITE_URL}/work/${study.slug}`,
    image: `${SITE_URL}/work/${study.slug}/opengraph-image`,
    author: { "@id": `${SITE_URL}/#person`, "@type": "Person", name: "Amar Kumar", url: SITE_URL },
    keywords: study.stack.join(", "),
  };

  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <div className="read-progress no-print" aria-hidden="true" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <article aria-labelledby="study-title" style={{ ["--tone" as string]: "var(--accent)" }}>
        <header className="on-dark relative z-0 overflow-hidden border-b border-line pb-14 pt-[calc(var(--header-h)+2.5rem)] sm:pb-16 lg:pt-[calc(var(--header-h)+3.5rem)]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="page-art page-art-dim" style={{ backgroundImage: "url(/world/system.webp)" }} />
            <div className="hairline-grid absolute inset-0 [mask-image:radial-gradient(60%_70%_at_80%_20%,#000,transparent_75%)]" />
            <div className="absolute -top-48 right-[-8%] h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(closest-side,var(--glow-1),transparent)]" />
          </div>

          <div className="container-x">
            <nav aria-label="Breadcrumb">
              <Link href={independent ? "/#projects" : "/#work"} className="link-u inline-flex items-center gap-2 text-sm text-fg-2 hover:text-fg">
                <ArrowLeft size={15} aria-hidden="true" />
                {independent ? "Independent projects" : "Client work"}
              </Link>
            </nav>

            <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-16">
              <div className="hero-in">
                <h1 id="study-title" className="display-2xl max-w-[14ch]">
                  {study.title}
                </h1>
                <p className="lede mt-5">{study.kind}. {study.overview.problem}</p>
                <p className="mt-5 max-w-[60ch] border-l-2 border-accent pl-4 text-fg-2">
                  <strong className="block font-medium text-fg">{study.status.label}</strong>
                  {study.status.body}
                </p>
              </div>

              <dl className="hero-in grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-6 text-sm lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0" style={{ "--i": 2 } as React.CSSProperties}>
                <div>
                  <dt className="text-fg-3">{independent ? "Type" : "Employer"}</dt>
                  <dd className="mt-1 text-fg">{study.employer}</dd>
                </div>
                {study.client && (
                  <div>
                    <dt className="text-fg-3">Client</dt>
                    <dd className="mt-1 text-fg">{study.client}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-fg-3">Role</dt>
                  <dd className="mt-1 text-fg">{study.role}</dd>
                </div>
                <div>
                  <dt className="text-fg-3">Period</dt>
                  <dd className="mt-1 text-fg">{study.period}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-fg-3">Technologies on this project</dt>
                  <dd className="mt-2">
                    <ul className="flex flex-wrap gap-1.5">
                      {study.stack.map((t) => (
                        <TechChip key={t} name={t} />
                      ))}
                    </ul>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </header>

        <div className="container-x grid gap-10 py-14 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-16 lg:py-20">
          <nav aria-label="On this page" className="hidden lg:block">
            <div className="sticky top-[calc(var(--header-h)+2rem)]">
              <p className="mb-3 text-sm text-fg-3">On this page</p>
              <ol className="space-y-1 border-l border-line">
                {sections.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="-ml-px block border-l border-transparent py-1.5 pl-4 text-sm text-fg-2 transition-colors duration-200 hover:border-[var(--tone)] hover:text-fg">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>

          <div className="min-w-0 max-w-[48rem]">
            <Block id="context" title="Context">
              <div className="space-y-4 text-fg-2">
                {[...study.context, ...study.myRole].map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </Block>

            {Demo && (
              <section id="demo" aria-label="Interactive view" className="border-t border-line py-10 sm:py-12">
                <Demo />
              </section>
            )}

            <Block id="problem" title="Problem">
              <Bullets items={study.problem} />
            </Block>

            <Block id="workflows" title="What it does">
              <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
                {study.workflows.map((w) => (
                  <div key={w.title}>
                    <dt className="font-medium text-fg">{w.title}</dt>
                    <dd className="mt-1 text-fg-2">{w.body}</dd>
                  </div>
                ))}
              </dl>
            </Block>

            <Block id="contribution" title="My contribution">
              <dl className="divide-y divide-line border-y border-line">
                {study.contribution.map((c) => (
                  <div key={c.area} className="grid gap-2 py-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
                    <dt className="font-medium text-fg">{c.area}</dt>
                    <dd className="space-y-2 text-fg-2">
                      {c.points.map((p) => (
                        <p key={p}>{p}</p>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </Block>

            <Block id="architecture" title="Architecture and data flow">
              <FlowDiagram flow={study.flow} />
            </Block>

            {study.security && (
              <Block id="security" title="Security">
                <Bullets items={study.security} />
              </Block>
            )}

            {study.challenges && (
              <Block id="challenges" title="Challenges and solutions">
                <dl className="space-y-7">
                  {study.challenges.map((c) => (
                    <div key={c.challenge}>
                      <dt className="font-medium text-fg">{c.challenge}</dt>
                      <dd className="mt-1.5 text-fg-2">{c.solution}</dd>
                    </div>
                  ))}
                </dl>
                <h3 className="mt-10 font-medium text-fg">Constraints</h3>
                <div className="mt-3">
                  <Bullets items={study.constraints} />
                </div>
              </Block>
            )}

            {study.deployment && (
              <Block id="deployment" title="Deployment">
                <Bullets items={study.deployment} />
              </Block>
            )}

            <Block id="outcomes" title="Outcomes">
              {!independent && <p className="mb-5 text-fg-2">These are delivered capabilities. No performance or business metrics are published for client and employer work.</p>}
              <Bullets items={study.outcomes} />
            </Block>

            {study.planned && (
              <Block id="planned" title="Not built yet">
                <Bullets items={study.planned} />
              </Block>
            )}

            {study.lessons && (
              <Block id="lessons" title="Lessons">
                <Bullets items={study.lessons} />
              </Block>
            )}
          </div>
        </div>

        <footer className="border-t border-line bg-bg-alt">
          <div className="container-x grid gap-6 py-12 md:grid-cols-2 md:items-center">
            <Link href={`/work/${next.slug}`} className="panel card-lift group block p-6">
              <span className="text-sm text-fg-2">Next case study</span>
              <span className="mt-2 flex items-center justify-between gap-4 font-display text-xl font-semibold text-fg">
                {next.title}
                <ArrowRight size={18} aria-hidden="true" className="shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
              </span>
              <span className="mt-1 block text-sm text-fg-2">{next.kind}</span>
            </Link>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <EmailLink className="btn btn-primary">
                <Mail size={16} aria-hidden="true" />
                Discuss this work
              </EmailLink>
              <a href={socials.resumeFile} target="_blank" rel="noopener" className="btn btn-secondary">
                View Resume
              </a>
            </div>
          </div>
        </footer>
      </article>
    </main>
  );
}
