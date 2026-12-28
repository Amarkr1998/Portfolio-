"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BriefcaseBusiness, House, Layers, Mail } from "lucide-react";
import AgentOrb from "@/components/assistant/AgentOrb";
import { useUIState } from "@/components/providers/UIStateProvider";
import { useActiveSection } from "@/hooks/useActiveSection";
import { useMode } from "@/hooks/useMode";
import { useStillScenes } from "@/hooks/useSceneMotion";

const TABS = [
  { href: "/#top", label: "Home", icon: House, on: ["approach"] },
  { href: "/#work", label: "Work", icon: Layers, on: ["work", "projects"] },
  null, // the assistant
  { href: "/#experience", label: "Career", icon: BriefcaseBusiness, on: ["experience", "stack", "about"] },
  { href: "/#contact", label: "Contact", icon: Mail, on: ["contact", "end"] },
];

// Phones and tablets: the main places and the assistant within thumb reach.
export default function Dock() {
  const home = usePathname() === "/";
  const active = useActiveSection(home) ?? "approach";
  const still = useStillScenes();
  const { scenes } = useMode();
  const { aiChatOpen, setAiChatOpen } = useUIState();
  return (
    <nav aria-label="Quick links" className="dock on-dark no-print">
      {TABS.map((t) =>
        t ? (
          <Link key={t.label} href={t.href} className="dock-item" aria-current={home && t.on.includes(active) ? "location" : undefined}>
            <t.icon size={21} aria-hidden="true" />
            {t.label}
          </Link>
        ) : (
          <button key="ask" type="button" className="dock-ask" aria-haspopup="dialog" aria-expanded={aiChatOpen} aria-label="Ask Amar AI" onClick={() => setAiChatOpen(true)}>
            <AgentOrb size={52} still={still || !scenes || aiChatOpen} />
          </button>
        )
      )}
    </nav>
  );
}
