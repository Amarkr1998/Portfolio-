import type { Metadata } from "next";
import Link from "next/link";
import { credentials, education, enterpriseProjects, profile, socials } from "@/data/portfolio";

export const metadata: Metadata = {
  title: "हिन्दी में परिचय",
  description: "अमर कुमार, एआई जावा फ़ुल स्टैक डेवलपर, नई दिल्ली। अनुभव, प्रोजेक्ट, तकनीक और संपर्क का संक्षिप्त परिचय।",
  alternates: { canonical: "/hi" },
  openGraph: { locale: "hi_IN", url: "/hi" },
};

export default function HindiPage() {
  return (
    <main id="main-content" lang="hi" tabIndex={-1} className="outline-none">
      <div className="container-x max-w-[56rem] pb-20 pt-[calc(var(--header-h)+3rem)]">
        <h1 className="display-xl !leading-tight">अमर कुमार</h1>
        <p className="lede mt-4">
          एआई जावा फ़ुल स्टैक डेवलपर, नई दिल्ली। सुरक्षित एंटरप्राइज़ सिस्टम और एआई पर आधारित एप्लिकेशन बनाने का {profile.experienceYears} वर्षों का अनुभव।
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href={socials.resumeFile} download="Amar_Kumar_Resume.pdf" className="btn btn-primary">रिज़्यूमे डाउनलोड करें</a>
          <a href={socials.email} className="btn btn-secondary">ईमेल करें</a>
          <a href={socials.phoneHref} className="btn btn-secondary">{socials.phoneDisplay}</a>
        </div>

        <section aria-labelledby="hi-exp" className="mt-14">
          <h2 id="hi-exp" className="display-md">अनुभव</h2>
          <div className="mt-5 space-y-7">
            <div>
              <h3 className="font-display text-xl font-semibold">Calance Software Pvt. Ltd.</h3>
              <p className="text-fg-2">एआई जावा फ़ुल स्टैक डेवलपर, सितंबर 2026 से अब तक। क्लाइंट: UTIITSL</p>
              <p className="mt-2 text-fg-2">
                जावा, स्प्रिंग बूट और MySQL से स्वास्थ्य सेवा के डैशबोर्ड, REST API और जटिल SQL रिपोर्टिंग। साथ में OTP प्रमाणीकरण, CAPTCHA, ऑडिट लॉगिंग और रेट लिमिटिंग जैसे सुरक्षा कार्य।
              </p>
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold">Migun India Pvt. Ltd.</h3>
              <p className="text-fg-2">सॉफ़्टवेयर इंजीनियर, मई 2024 से अगस्त 2026</p>
              <p className="mt-2 text-fg-2">
                अपॉइंटमेंट और थेरेपी बुकिंग के एप्लिकेशन, और CredAssist360: एआई की मदद से स्वास्थ्य सेवा प्रदाताओं के दस्तावेज़ जाँचने का प्लेटफ़ॉर्म, जिसमें अंतिम निर्णय इंसान लेते हैं।
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby="hi-work" className="mt-14">
          <h2 id="hi-work" className="display-md">प्रोजेक्ट</h2>
          <p className="mt-4 text-fg-2">UTIITSL के लिए: {enterpriseProjects.map((p) => p.name).join(", ")}</p>
          <ul className="mt-4 space-y-3 text-fg-2">
            <li><Link href="/work/agentshield-ai" className="link-u link-u-static font-medium">AgentShield AI</Link>: एआई एजेंट पर नीति और मानवीय स्वीकृति का नियंत्रण। निजी प्रोजेक्ट, अभी शुरुआती संस्करण।</li>
            <li><Link href="/work/paynexa" className="link-u link-u-static font-medium">PayNexa</Link>: भुगतान और डबल-एंट्री लेजर का प्लेटफ़ॉर्म। निजी प्रोजेक्ट, केवल सैंडबॉक्स में।</li>
          </ul>
        </section>

        <section aria-labelledby="hi-edu" className="mt-14">
          <h2 id="hi-edu" className="display-md">शिक्षा और प्रमाणपत्र</h2>
          <p className="mt-4 text-fg-2">सूचना प्रौद्योगिकी में बी.टेक, {education.institution}, {education.period}, CGPA {education.cgpa}</p>
          <ul className="mt-3 space-y-1 text-fg-2" lang="en">
            {credentials.map((c) => <li key={c.name}>{c.name}</li>)}
          </ul>
        </section>
        <p className="mt-14 text-fg-2">प्रोजेक्ट का पूरा विवरण <Link href="/" hrefLang="en" className="link-u link-u-static">अंग्रेज़ी में</Link> उपलब्ध है।</p>
      </div>
    </main>
  );
}
