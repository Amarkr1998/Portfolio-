"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

// On phones a long list starts with four entries (.more in globals.css).
export default function ShowMore({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ul className={`more ${className}`} data-open={open}>
        {children}
      </ul>
      {!open && (
        <button type="button" onClick={() => setOpen(true)} className="more-btn btn btn-secondary mt-5 w-full">
          {label}
          <ChevronDown size={18} aria-hidden="true" />
        </button>
      )}
    </>
  );
}
