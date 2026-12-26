"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

// A quiet synthesised pad. Off until asked for, never remembered, no download.
export default function AmbientSound() {
  const [on, setOn] = useState(false);
  const ctx = useRef<AudioContext | null>(null);

  const stop = () => {
    const c = ctx.current;
    ctx.current = null;
    void c?.close();
  };
  useEffect(() => stop, []);

  const toggle = () => {
    if (on) stop();
    else {
      const c = new AudioContext();
      const out = c.createGain();
      out.gain.setValueAtTime(0, c.currentTime);
      out.gain.linearRampToValueAtTime(0.045, c.currentTime + 4);
      const low = c.createBiquadFilter();
      low.type = "lowpass";
      low.frequency.value = 520;
      low.connect(out).connect(c.destination);
      [55, 82.4, 110, 164.8].forEach((hz, i) => {
        const o = c.createOscillator();
        o.type = i % 2 ? "sine" : "triangle";
        o.frequency.value = hz;
        const g = c.createGain();
        g.gain.value = 0.5;
        const lfo = c.createOscillator();
        lfo.frequency.value = 0.05 + i * 0.023;
        const depth = c.createGain();
        depth.gain.value = 0.35;
        lfo.connect(depth).connect(g.gain);
        o.connect(g).connect(low);
        o.start();
        lfo.start();
      });
      ctx.current = c;
    }
    setOn(!on);
  };

  return (
    <button type="button" onClick={toggle} aria-pressed={on} data-modes="cinematic" className="inline-flex min-h-8 items-center gap-2 text-fg-2 hover:text-fg">
      {on ? <Volume2 size={14} aria-hidden="true" /> : <VolumeX size={14} aria-hidden="true" />}
      Ambient sound {on ? "on" : "off"}
    </button>
  );
}
