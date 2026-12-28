import type { Metadata, Viewport } from "next";
import { Geist, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { UIStateProvider } from "@/components/providers/UIStateProvider";
import ClientWidgets from "@/components/providers/ClientWidgets";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import Dock from "@/components/site/Dock";
import { modeInitScript, themeInitScript } from "@/lib/init-scripts";
import { caseStudies, credentials, education, profile, skillGroups, socials } from "@/data/portfolio";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "@/lib/site";

// next/font downloads these at build time and serves them from this origin —
// no runtime requests to Google.
const geist = Geist({ variable: "--font-geist", subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], display: "swap", preload: false });
const display = Space_Grotesk({ variable: "--font-space", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: "%s — Amar Kumar" },
  description: SITE_DESCRIPTION,
  applicationName: "Amar Kumar — Portfolio",
  authors: [{ name: profile.name, url: SITE_URL }],
  creator: profile.name,
  keywords: [
    "Amar Kumar",
    "AI Java Full Stack Developer",
    "Java Full Stack Developer",
    "Java Full Stack Engineer",
    "Spring Boot Developer",
    "Agentic AI Developer",
    "Enterprise Application Developer",
    "Java AI Engineer",
    "Spring Boot",
    "React.js",
    "REST APIs",
    "SQL",
    "Healthcare software",
    "Spring AI",
    "Azure OpenAI",
    "New Delhi",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: "Amar Kumar",
    locale: "en_IN",
    firstName: "Amar",
    lastName: "Kumar",
  },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
  appleWebApp: { capable: true, title: "Amar Kumar", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#05070c",
  // Full screen on phones with a notch; the edges are padded in globals.css.
  viewportFit: "cover",
  // Lets the chat panel shrink with the on-screen keyboard instead of
  // being covered by it.
  interactiveWidget: "resizes-content",
};

const person = {
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: profile.name,
  jobTitle: profile.title,
  description: profile.summary,
  url: SITE_URL,
  email: `mailto:${socials.emailAddress}`,
  address: { "@type": "PostalAddress", addressLocality: "New Delhi", addressCountry: "IN" },
  worksFor: { "@type": "Organization", name: profile.current.company },
  alumniOf: { "@type": "CollegeOrUniversity", name: education.institution },
  hasCredential: credentials.map((c) => ({
    "@type": "EducationalOccupationalCredential",
    name: c.name,
    credentialCategory: "certification",
    recognizedBy: { "@type": "Organization", name: c.issuer },
    ...(c.url ? { url: c.url } : {}),
  })),
  knowsAbout: Array.from(
    new Set(skillGroups.flatMap((g) => g.skills.filter((s) => s.evidence?.length).map((s) => s.name)))
  ),
  sameAs: [socials.linkedin, socials.github],
  subjectOf: caseStudies.map((c) => ({ "@type": "CreativeWork", name: c.title, url: `${SITE_URL}/work/${c.slug}` })),
};
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "ProfilePage", "@id": `${SITE_URL}/#profile`, url: SITE_URL, name: SITE_TITLE, mainEntity: { "@id": person["@id"] } },
    person,
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${mono.variable} ${display.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Applies the stored theme and experience mode before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript + modeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <UIStateProvider>
          <Header />
          <div className="flex-1">{children}</div>
          <Footer />
          <Dock />
          <ClientWidgets />
        </UIStateProvider>
      </body>
    </html>
  );
}
