// Tracks whatever Vercel currently considers the production URL — the
// project's .vercel.app address by default, or a custom domain once one is
// attached — instead of hardcoding a domain that isn't owned yet. The
// fallback is the project's existing Vercel deployment.
export const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "https://portfolio-ten-omega-40sz2fb2ue.vercel.app";

export const SITE_TITLE = "Amar Kumar — AI Java Full Stack Developer";
export const SITE_DESCRIPTION =
  "Java full stack developer in New Delhi building secure enterprise systems with Java, Spring Boot and React, and governed AI applications with Spring AI and Azure OpenAI.";
