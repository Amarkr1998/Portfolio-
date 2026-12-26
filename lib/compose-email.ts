import { socials } from "@/data/portfolio";

/** Opens a prefilled email to Amar in the visitor's own mail. Sends nothing. */
export function composeEmail(subject: string, body: string, touch: boolean) {
  const s = encodeURIComponent(subject);
  const b = encodeURIComponent(body);
  if (touch) window.open(`${socials.email}?subject=${s}&body=${b}`, "_self");
  else window.open(`${socials.emailCompose}&su=${s}&body=${b}`, "_blank", "noopener,noreferrer");
}
