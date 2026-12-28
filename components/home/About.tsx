import { ArrowUpRight, Award, GraduationCap } from "lucide-react";
import Swipe from "@/components/ui/Swipe";
import Tilt from "@/components/ui/Tilt";
import { about, credentials, education } from "@/data/portfolio";


export default function About() {
  return (
    <section id="about" aria-labelledby="about-heading" className="section">
      <div className="container-x">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-20">
          <div className="reveal">
            <h2 id="about-heading" className="display-md !leading-[1.3]">
              {about.lead}
            </h2>
            <div className="mt-8 space-y-5 text-fg-2 prose-measure">
              {about.paragraphs.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
          </div>

          <ul className="reveal self-end">
            {about.focus.map((f) => (
              <li key={f.title} className="border-t border-line py-5">
                <div>
                  <h3 className="font-display text-xl font-semibold text-fg">{f.title}</h3>
                  <p className="mt-1 text-fg-2">{f.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <h3 className="mt-16 font-display text-2xl font-semibold lg:mt-20">Certifications and education</h3>
        <div className="mt-6">
        <Swipe className="lg:grid-cols-3" label="Certifications and education" names={[...credentials.map((c) => c.name), education.degree]}>
          {credentials.map((c) => (
            <li key={c.name}>
              <Tilt className="h-full">
                <article className="credential h-full">
                  <Award size={22} aria-hidden="true" className="text-accent" />
                  <h4 className="mt-6 font-display text-lg font-semibold leading-snug">{c.name}</h4>
                  <p className="mt-2 text-fg-2">
                    {c.issuer}
                    {c.issued && `, ${c.issued}`}
                  </p>
                  {c.url && (
                    <a href={c.url} target="_blank" rel="noopener noreferrer" className="link-u link-u-static mt-5 inline-flex items-center gap-1 self-start font-medium">
                      Verify credential
                      <ArrowUpRight size={14} aria-hidden="true" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  )}
                </article>
              </Tilt>
            </li>
          ))}
          <li>
            <Tilt className="h-full">
              <article className="credential h-full">
                <GraduationCap size={22} aria-hidden="true" className="text-accent" />
                <h4 className="mt-6 font-display text-lg font-semibold leading-snug">{education.degree}</h4>
                <p className="mt-2 text-fg-2">
                  {education.institution}, {education.university}
                </p>
                <p className="mt-2 text-fg-2">
                  {education.period}, CGPA <span className="font-semibold text-fg">{education.cgpa}</span>
                </p>
              </article>
            </Tilt>
          </li>
        </Swipe>
        </div>
      </div>
    </section>
  );
}
