import { ArrowUpRight, FileText, Mail, Phone } from "lucide-react";
import { contact, socials } from "@/data/portfolio";
import ContactForm from "@/components/home/ContactForm";
import AndroidApp from "@/components/ui/AndroidApp";
import { CopyEmailButton, EmailLink } from "@/components/ui/ContactActions";
import { GithubIcon, LinkedinIcon } from "@/components/ui/icons";

const LINKS = [
  { label: "LinkedIn", href: socials.linkedin, icon: <LinkedinIcon size={20} />, external: true },
  { label: "GitHub", href: socials.github, icon: <GithubIcon size={20} />, external: true },
  { label: "Resume (PDF)", href: socials.resumeFile, icon: <FileText size={20} aria-hidden="true" />, external: true },
  { label: socials.phoneDisplay, href: socials.phoneHref, icon: <Phone size={20} aria-hidden="true" />, external: false },
];

export default function Contact() {
  return (
    <section id="contact" data-stage="emblem" aria-labelledby="contact-heading" className="stage chapter">
      <div className="container-x sheet pb-16 lg:pb-0">
        <div className="max-w-[40rem]">
          <h2 id="contact-heading" className="display-2xl">
            {contact.headline}
          </h2>
          <p className="lede mt-6">{contact.body}</p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <EmailLink className="btn btn-primary">
              <Mail size={18} aria-hidden="true" />
              Email me
            </EmailLink>
            <CopyEmailButton />
            <span className="text-fg-2">{socials.emailAddress}</span>
          </div>
          <div className="glass mt-10 p-6 sm:p-8">
            <ContactForm />
          </div>
          <ul className="mt-8 grid gap-x-8 sm:grid-cols-2">
            {LINKS.map((item) => (
              <li key={item.label} className="border-b border-line-strong">
                <a
                  href={item.href}
                  {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex min-h-16 items-center gap-3 text-lg text-fg hover:text-accent"
                >
                  {item.icon}
                  <span className="font-medium">{item.label}</span>
                  <span className="sr-only">{item.external ? "(opens in a new tab)" : "(call)"}</span>
                  <ArrowUpRight size={18} aria-hidden="true" className="ml-auto text-fg-2 group-hover:text-accent" />
                </a>
              </li>
            ))}
          </ul>
          <AndroidApp />
        </div>
      </div>
    </section>
  );
}
