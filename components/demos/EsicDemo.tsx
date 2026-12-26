"use client";

import { useState } from "react";
import DemoFrame from "./DemoFrame";
import Segmented from "@/components/ui/Segmented";
import { ESIC_MEASURES, ESIC_REGIONS, ESIC_YEARS, MONTHS, esicSeries, type Measure } from "@/lib/demos";

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

export default function EsicDemo() {
  const [year, setYear] = useState("1");
  const [region, setRegion] = useState("all");
  const [measure, setMeasure] = useState<Measure>("claims");
  const [hover, setHover] = useState<number | null>(null);
  const y = Number(year);
  const r = region === "all" ? null : Number(region);
  const data = esicSeries(y, r, measure);
  const step = [50, 100, 200, 250, 500].find((s) => Math.max(...data) / s <= 4) ?? 1000;
  const top = Math.ceil(Math.max(...data) / step) * step;
  const peak = data.indexOf(Math.max(...data));
  const ranking = ESIC_REGIONS.map((name, i) => ({ name, value: sum(esicSeries(y, i, measure)) })).sort((a, b) => b.value - a.value);
  const where = r === null ? "all regions" : ESIC_REGIONS[r];

  return (
    <DemoFrame title="Try the filtering model" note="Synthetic demonstration data. Not ESIC data, and not the client's interface.">
      <div className="grid gap-4 sm:grid-cols-2">
        <Segmented label="Financial year" value={year} onChange={setYear} options={ESIC_YEARS.map((l, i) => ({ id: String(i), label: l }))} />
        <Segmented label="Region" value={region} onChange={setRegion} options={[{ id: "all", label: "All" }, ...ESIC_REGIONS.map((l, i) => ({ id: String(i), label: l.replace("Region ", "") }))]} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2 lg:grid-cols-4" role="group" aria-label="Measure to chart">
        {(Object.keys(ESIC_MEASURES) as Measure[]).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={m === measure}
            onClick={() => setMeasure(m)}
            className={`rounded-[var(--radius-md)] border p-3 text-left transition-colors ${m === measure ? "border-[var(--line-accent)] bg-[color-mix(in_srgb,var(--accent)_10%,transparent)]" : "border-line hover:border-line-strong"}`}
          >
            <span className="block text-xs text-fg-2">{ESIC_MEASURES[m]}</span>
            <span className="mt-1 block text-xl font-semibold tabular-nums text-fg">{sum(esicSeries(y, r, m)).toLocaleString("en-IN")}</span>
          </button>
        ))}
      </div>

      <p className="mt-6 text-sm font-medium text-fg">
        {ESIC_MEASURES[measure]} by month, {where}
      </p>
      <div className="relative mt-3 h-52 pl-10" aria-hidden="true" onPointerLeave={() => setHover(null)}>
        {Array.from({ length: top / step + 1 }, (_, i) => i * step).map((t) => (
          <div key={t} className="absolute inset-x-0 border-t border-line" style={{ bottom: `calc(1.5rem + (100% - 1.5rem) * ${t / top})` }}>
            <span className="absolute left-0 -translate-y-1/2 bg-surface pr-2 text-xs tabular-nums text-fg-3">{t.toLocaleString("en-IN")}</span>
          </div>
        ))}
        <div className="relative flex h-full">
          {data.map((v, i) => (
            <div key={i} className="relative flex flex-1 flex-col justify-end" onPointerEnter={() => setHover(i)}>
              <div className="relative flex min-h-0 flex-1 items-end justify-center">
                <div
                  className="w-full max-w-6 rounded-t transition-[height,opacity] duration-300"
                  style={{ height: `${(v / top) * 100}%`, background: "var(--accent)", opacity: hover === null || hover === i ? 1 : 0.45, marginInline: 1 }}
                />
                {(hover === i || (hover === null && i === peak)) && (
                  <span className="absolute left-1/2 z-10 -translate-x-1/2 -translate-y-1 whitespace-nowrap rounded border border-line-strong bg-surface-2 px-1.5 py-0.5 text-xs tabular-nums text-fg" style={{ bottom: `${(v / top) * 100}%` }}>
                    {v.toLocaleString("en-IN")}
                  </span>
                )}
              </div>
              <span className="h-6 pt-1.5 text-center text-xs text-fg-3">
                <span className="hidden sm:inline">{MONTHS[i]}</span>
                <span className="sm:hidden">{MONTHS[i][0]}</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <p className="text-sm font-medium text-fg">Regions ranked by {ESIC_MEASURES[measure].toLowerCase()}</p>
          <ol className="mt-2 divide-y divide-line text-sm">
            {ranking.map((x, i) => (
              <li key={x.name} className="flex justify-between py-1.5 text-fg-2">
                <span>
                  {i + 1}. {x.name}
                </span>
                <span className="tabular-nums text-fg">{x.value.toLocaleString("en-IN")}</span>
              </li>
            ))}
          </ol>
        </div>
        <details className="text-sm">
          <summary className="cursor-pointer font-medium text-fg">View monthly figures as a table</summary>
          <table className="mt-2 w-full">
            <caption className="sr-only">
              {ESIC_MEASURES[measure]}, {where}, {ESIC_YEARS[y]} (synthetic)
            </caption>
            <thead>
              <tr className="text-left text-fg-3">
                <th scope="col" className="py-1 font-normal">Month</th>
                <th scope="col" className="py-1 text-right font-normal">{ESIC_MEASURES[measure]}</th>
              </tr>
            </thead>
            <tbody>
              {data.map((v, i) => (
                <tr key={i} className="border-t border-line">
                  <th scope="row" className="py-1 text-left font-normal text-fg-2">{MONTHS[i]}</th>
                  <td className="py-1 text-right tabular-nums text-fg">{v.toLocaleString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </div>
    </DemoFrame>
  );
}
