"use client";

import { Children, useRef, useState, type ReactNode } from "react";

/**
 * A list that becomes a row of cards to swipe through below the desktop
 * layout. It is a plain scrolling list: swiping, the keyboard and a browser
 * without JavaScript all work; the dots only add a shortcut and a position.
 */
export default function Swipe({ as: List = "ul", names, className = "", label, children }: { as?: "ul" | "ol"; names: string[]; className?: string; label: string; children: ReactNode }) {
  const list = useRef<HTMLUListElement & HTMLOListElement>(null);
  const [at, setAt] = useState(0);

  const onScroll = () => {
    const el = list.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    // Every card can stop at the left edge, so they are evenly spaced.
    const way = el.scrollLeft / (el.scrollWidth - el.clientWidth);
    setAt(Math.round(way * (Children.count(children) - 1)));
  };
  const go = (i: number) => {
    const el = list.current;
    if (el) el.scrollTo({ left: (i / (names.length - 1)) * (el.scrollWidth - el.clientWidth) });
  };

  return (
    <div className="swipe">
      <List ref={list} onScroll={onScroll} className={`swipe-row ${className}`}>
        {children}
      </List>
      <div role="group" aria-label={label} className="swipe-dots">
        {names.map((n, i) => (
          <button key={n} type="button" aria-label={n} aria-current={i === at ? "true" : undefined} onClick={() => go(i)} />
        ))}
      </div>
    </div>
  );
}
