"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUp, ClipboardList, FolderSearch, Mail, Maximize2, Minimize2, Navigation, Square, SquarePen, X } from "lucide-react";
import { useUIState } from "@/components/providers/UIStateProvider";
import AgentMessage, { UserMessage } from "@/components/assistant/AgentMessage";
import AgentOrb from "@/components/assistant/AgentOrb";
import { useAgent } from "@/components/assistant/useAgent";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useMode } from "@/hooks/useMode";
import { useStillScenes } from "@/hooks/useSceneMotion";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useTheme } from "@/hooks/useTheme";
import { caseStudies } from "@/data/portfolio";
import { MAX_MESSAGE_LENGTH } from "@/lib/ai-constants";
import type { Action } from "@/lib/agent-types";

// Wide screens have room to dock the panel beside the page, so the page stays
// usable and visibly follows the agent. Elsewhere it is a modal sheet.
const DOCK = "(min-width: 1024px)";
const useDocked = () =>
  useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(DOCK);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(DOCK).matches,
    () => true
  );

const JD = "Compare Amar with this job description:\n\n";

export default function AIAssistant() {
  const { aiChatOpen: open, setAiChatOpen: setOpen, commandPaletteOpen } = useUIState();
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { mode, setMode, scenes } = useMode();
  const reducedMotion = useReducedMotion();
  const docked = useDocked();
  const quiet = useStillScenes();
  const still = quiet || !scenes;
  const [input, setInput] = useState("");
  const [wide, setWide] = useState(false);
  const [hint, setHint] = useState("");
  const [near, setNear] = useState(false); // pointer or focus on the launcher
  const [aiOn, setAiOn] = useState<boolean | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launchRef = useRef<HTMLButtonElement>(null);
  const follow = useRef(true);

  // The agent can only suggest these few reversible things; this carries them
  // out and returns the way back.
  const act = (a: Action) => {
    if (a.kind === "open" && a.href.startsWith("/") && !a.href.startsWith("//")) {
      const back = window.location.pathname + window.location.hash;
      const y = window.scrollY;
      router.push(a.href);
      if (!docked) setTimeout(() => setOpen(false), 900);
      return () => {
        router.push(back, { scroll: false });
        setTimeout(() => window.scrollTo({ top: y, behavior: "instant" }), 250);
      };
    }
    if (a.kind === "display") {
      const was = { theme, mode };
      if (a.theme) setTheme(a.theme);
      if (a.mode) setMode(a.mode);
      return () => {
        setTheme(was.theme);
        setMode(was.mode);
      };
    }
  };
  const agent = useAgent({ page: pathname, act });
  const { messages, busy } = agent;
  const speaking = busy && !!messages.at(-1)?.content;
  const running = busy ? messages.at(-1)?.steps.find((s) => !s.done)?.label ?? (speaking ? "Answering" : "Thinking") : null;
  const project = caseStudies.find((c) => pathname === `/work/${c.slug}`);

  useFocusTrap(panelRef, open && !docked);

  useEffect(() => {
    if (!open) return;
    const launcher = launchRef.current;
    // On phones, focusing the box would raise the keyboard over the suggestions.
    requestAnimationFrame(() => (docked ? inputRef.current : panelRef.current)?.focus({ preventScroll: true }));
    return () => {
      // Whatever had focus is gone with the panel, so go back to its button.
      requestAnimationFrame(() => (!document.activeElement || document.activeElement === document.body) && launcher?.focus({ preventScroll: true }));
    };
    // Only on opening: resizing the window shouldn't move focus.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // As a sheet it holds the page still and keeps to the part of the screen the
  // keyboard leaves free, which Safari only reports through visualViewport.
  useEffect(() => {
    if (!open || docked) return;
    const root = document.documentElement;
    const vv = window.visualViewport;
    const fit = () => {
      panelRef.current?.style.setProperty("--vv-h", `${vv?.height ?? window.innerHeight}px`);
      panelRef.current?.style.setProperty("--vv-top", `${vv?.offsetTop ?? 0}px`);
    };
    fit();
    root.style.overflow = "hidden";
    vv?.addEventListener("resize", fit);
    vv?.addEventListener("scroll", fit);
    return () => {
      root.style.overflow = "";
      vv?.removeEventListener("resize", fit);
      vv?.removeEventListener("scroll", fit);
    };
  }, [open, docked]);

  useEffect(() => {
    if (!open || commandPaletteOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, commandPaletteOpen, setOpen]);

  useEffect(() => {
    if (!open || aiOn !== null) return;
    fetch("/api/ai/chat", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { configured?: boolean }) => setAiOn(!!d.configured))
      .catch(() => {});
  }, [open, aiOn]);

  // Keep up with a growing answer, but never past its beginning: a long one is
  // read from the top. Stops if the visitor scrolls away.
  useEffect(() => {
    const log = logRef.current;
    const answer = log?.querySelector<HTMLElement>("[data-latest]");
    if (log && answer && follow.current) log.scrollTo({ top: Math.min(log.scrollHeight - log.clientHeight, answer.offsetTop - 64) });
  }, [messages, open]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [input, open]);

  function send(text: string) {
    if (!text.trim()) return;
    if (busy) return setHint("Still working. Wait a moment or press Stop.");
    follow.current = true;
    setHint("");
    setInput("");
    agent.send(text);
    inputRef.current?.focus({ preventScroll: true });
  }
  function start(text: string) {
    setInput(text);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(text.length, text.length);
    });
  }

  // `fill` puts a start in the box for the visitor to finish; `ask` sends at once.
  const tasks: { icon: typeof Mail; title: string; body: string; ask?: string; fill?: string }[] = [
    { icon: ClipboardList, title: "Match a job description", body: "Paste one and see which skills he has used, and where", fill: JD },
    project
      ? { icon: FolderSearch, title: `Explain ${project.short}`, body: "The page you’re on, in a few sentences", ask: `Explain ${project.title} in simple terms.` }
      : { icon: FolderSearch, title: "Compare two projects", body: "How AgentShield AI and PayNexa differ", ask: "Compare AgentShield AI and PayNexa." },
    { icon: Navigation, title: "Show me his AI work", body: "Opens the page and explains it", ask: "Open the case study with his professional AI work, and tell me why it matters." },
    { icon: Mail, title: "Write to Amar", body: "Drafts an email that you check and send", ask: "Draft a message to Amar about a role on my team." },
  ];

  const lastId = messages.at(-1)?.id;
  const t = reducedMotion ? { duration: 0 } : { duration: 0.34, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <>
      <button
        ref={launchRef}
        type="button"
        onClick={() => setOpen(true)}
        onPointerEnter={() => setNear(true)}
        onPointerLeave={() => setNear(false)}
        onFocus={() => setNear(true)}
        onBlur={() => setNear(false)}
        className={`ai-launch on-dark no-print fixed bottom-6 right-6 z-[90] flex h-14 items-center gap-2.5 rounded-full pl-1.5 pr-5 text-fg max-lg:hidden ${open ? "invisible" : ""}`}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <AgentOrb size={46} state={near ? "speaking" : "idle"} still={still || !near || open} />
        <span className="font-medium">Ask Amar AI</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            role="dialog"
            tabIndex={-1}
            aria-modal={docked ? undefined : true}
            aria-labelledby="ask-amar-title"
            aria-describedby="ask-amar-help"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: docked ? 40 : 0, y: docked ? 0 : 60 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: docked ? 40 : 0, y: docked ? 0 : 60 }}
            transition={t}
            data-busy={busy}
            data-wide={wide}
            className="agent-panel on-dark no-print"
          >
            <header className="flex items-center gap-3 px-4 py-3 sm:px-5">
              {messages.length > 0 && <AgentOrb size={46} state={speaking ? "speaking" : busy ? "working" : "idle"} still={still} className="-ml-1 shrink-0" />}
              <div className="min-w-0 flex-1">
                <h2 id="ask-amar-title" className="font-display text-lg font-semibold leading-tight">Ask Amar AI</h2>
                <p role="status" className="truncate text-sm text-fg-2">
                  {running ?? (aiOn === false ? "AI is off, quoting the portfolio" : project ? `Reading along: ${project.short}` : "Ready")}
                </p>
              </div>
              {messages.length > 0 && (
                <button type="button" onClick={() => { agent.reset(); inputRef.current?.focus(); }} className="icon-btn" aria-label="New chat" title="New chat">
                  <SquarePen size={18} aria-hidden="true" />
                </button>
              )}
              <button type="button" onClick={() => setWide(!wide)} className="icon-btn hidden lg:inline-flex" aria-label={wide ? "Make panel narrower" : "Make panel wider"} title={wide ? "Narrower" : "Wider"}>
                {wide ? <Minimize2 size={17} aria-hidden="true" /> : <Maximize2 size={17} aria-hidden="true" />}
              </button>
              <button type="button" onClick={() => setOpen(false)} className="icon-btn" aria-label="Close Ask Amar AI">
                <X size={20} aria-hidden="true" />
              </button>
            </header>
            <div aria-hidden="true" className="agent-beam" />

            <div
              ref={logRef}
              role="log"
              tabIndex={0}
              aria-label="Conversation"
              aria-busy={busy}
              onWheel={() => (follow.current = false)}
              onTouchMove={() => (follow.current = false)}
              className="agent-log relative flex flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-4 pb-8 pt-5 sm:px-5"
            >
              {messages.length === 0 && (
                <div className="my-auto">
                  <AgentOrb size={docked ? 200 : 148} still={still} className="mx-auto [@media(max-height:42rem)]:hidden" />
                  <p className="mx-auto mt-3 max-w-[20ch] text-balance text-center font-display text-[1.75rem] font-semibold leading-[1.15] tracking-tight">What do you want to know about Amar&rsquo;s work?</p>
                  <ul className="agent-tasks mt-6">
                    {tasks.map(({ icon: Icon, title, body, ask, fill }) => (
                      <li key={title}>
                        <button type="button" onClick={() => (fill ? start(fill) : send(ask ?? ""))} className="agent-task">
                          <Icon size={20} className="shrink-0 text-accent" aria-hidden="true" />
                          <span className="min-w-0 flex-1">
                            <span className="block font-medium leading-snug text-fg">{title}</span>
                            <span className="mt-0.5 block text-sm leading-snug text-fg-2">{body}</span>
                          </span>
                          <ArrowRight size={17} className="agent-go" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {messages.map((m) =>
                m.role === "user" ? (
                  <UserMessage key={m.id} text={m.content} />
                ) : (
                  <AgentMessage key={m.id} latest={m.id === lastId} m={m} live={busy && m.id === lastId} still={still} onRetry={agent.retry} onUndo={(i) => agent.undo(m.id, i)} />
                )
              )}
              {!busy && !!messages.at(-1)?.followUps.length && (
                <ul aria-label="Ask next" className="agent-tasks">
                  {messages.at(-1)!.followUps.map((q) => (
                    <li key={q}>
                      <button type="button" onClick={() => send(q)} className="agent-task !py-2.5 text-fg">
                        <span className="flex-1">{q}</span>
                        <ArrowRight size={16} className="agent-go" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="px-4 pb-4 pt-2 sm:px-5">
              <div className="agent-composer">
                <label htmlFor="ask-amar-input" className="sr-only">Your question</label>
                <textarea
                  id="ask-amar-input"
                  ref={inputRef}
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onPaste={(e) => {
                    const el = e.currentTarget;
                    const size = input.length - (el.selectionEnd - el.selectionStart) + e.clipboardData.getData("text").length;
                    if (size > MAX_MESSAGE_LENGTH) setHint(`Cut to ${MAX_MESSAGE_LENGTH.toLocaleString("en")} characters. The first part will be sent.`);
                  }}
                  onKeyDown={(e) => {
                    // keyCode 229: an input method is still composing.
                    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                      e.preventDefault();
                      send(input);
                    }
                  }}
                  placeholder={project ? `Ask about ${project.short}` : "Ask, or paste a job description"}
                  className="max-h-[200px] min-h-11 flex-1 resize-none bg-transparent py-2.5 text-base leading-snug text-fg outline-none placeholder:text-fg-3"
                  maxLength={MAX_MESSAGE_LENGTH}
                  enterKeyHint="send"
                  aria-describedby="ask-amar-help"
                />
                {busy ? (
                  <button type="button" onClick={agent.stop} className="btn btn-secondary h-11 min-h-0 w-11 shrink-0 !px-0" aria-label="Stop answer" title="Stop">
                    <Square size={14} fill="currentColor" aria-hidden="true" />
                  </button>
                ) : (
                  <button type="submit" disabled={!input.trim()} className="agent-send btn btn-primary h-11 min-h-0 w-11 shrink-0 !px-0" aria-label="Send question" title="Send">
                    <ArrowUp size={18} aria-hidden="true" />
                  </button>
                )}
              </div>
              <p id="ask-amar-help" className="mt-2 text-sm text-fg-2">
                <span role="status">{hint || (aiOn === false ? "Answers are quoted from this portfolio." : "AI answers from this portfolio. Check anything important.")}</span>
              </p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
