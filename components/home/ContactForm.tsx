"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { useIsTouchDevice } from "@/hooks/useIsTouchDevice";
import { socials } from "@/data/portfolio";
import { composeEmail } from "@/lib/compose-email";

// Writes the email for the visitor and opens it in their own mail app. Nothing
// is sent to or stored by this site, so there is no inbox to spam or leak.
export default function ContactForm() {
  const touch = useIsTouchDevice();
  const [opened, setOpened] = useState(false);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const get = (k: string) => String(d.get(k) ?? "").trim();
    composeEmail(`${get("topic")}: ${get("name")}`, `${get("message")}\n\n${get("name")}`, touch);
    setOpened(true);
  };
  const field = "mt-1.5 w-full rounded-[var(--radius-md)] border border-line-strong bg-surface px-3 text-fg";

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor="cf-name" className="text-fg-2">Your name</label>
        <input id="cf-name" name="name" required maxLength={80} autoComplete="name" className={`${field} h-12`} />
      </div>
      <div>
        <label htmlFor="cf-topic" className="text-fg-2">About</label>
        <select id="cf-topic" name="topic" className={`${field} h-12`}>
          <option>Job opportunity</option>
          <option>Project</option>
          <option>Question about the work</option>
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="cf-message" className="text-fg-2">Message</label>
        <textarea id="cf-message" name="message" required minLength={10} maxLength={1500} rows={4} className={`${field} py-2.5`} />
      </div>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button type="submit" className="btn btn-secondary">
          <Send size={15} aria-hidden="true" /> Open as an email
        </button>
        <p role="status" className="text-fg-2">
          {opened ? `If nothing opened, write to ${socials.emailAddress}.` : `Opens ${touch ? "your mail app" : "Gmail"} so you can check it and send.`}
        </p>
      </div>
    </form>
  );
}
