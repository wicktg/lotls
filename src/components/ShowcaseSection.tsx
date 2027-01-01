"use client";

import { useState, useEffect } from "react";
import lotlsData from "@/data/lotls.json";
import { SITE } from "@/lib/site";
import { trackEvent } from "@/lib/track";

type LotlItem = (typeof lotlsData)[number];

const FEATURED_HERO_IDS = [1068, 897, 146, 15];
const CAROUSEL_IDS = [77, 444, 152, 380, 1234, 600, 920];

export function ShowcaseSection() {
  const [selected, setSelected] = useState<LotlItem | null>(null);

  const byId = new Map(lotlsData.map((l) => [l.id, l]));
  const featured = FEATURED_HERO_IDS.map((id) => byId.get(id)!).filter(Boolean);
  const carousel = CAROUSEL_IDS.map((id) => byId.get(id)!).filter(Boolean);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  return (
    <section
      id="collection"
      className="relative overflow-hidden bg-[#6d30eb] border-t-4 border-[#141018] py-20 sm:py-28"
    >
      {/* Two-column layout echoing reference video "Brought to you by:" section */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-14 px-6 sm:px-8 lg:grid-cols-12 lg:items-center">
        {/* Left column: headline + stats */}
        <div className="lg:col-span-6 flex flex-col items-start">
          <h2 className="font-display text-5xl sm:text-6xl text-[#ffda3e] leading-tight">
            Meet the Lotls:
          </h2>
          <p className="mt-4 max-w-md text-base sm:text-lg leading-relaxed text-white/90">
            Deep beneath the currents, 1,234 Obsidian Black axolotls awakened
            from the quiet dark, rising to claim a world of their own on{" "}
            {SITE.chain}.
          </p>

          {/* Compact crisp stats strip */}
          <div className="mt-8 grid w-full max-w-md grid-cols-3 gap-3">
            {[
              { label: "Supply", value: "1,234" },
              { label: "Traits", value: "136" },
              { label: "1/1 Sets", value: "9" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border-[3px] border-[#141018] bg-[#531ec7] px-3 py-4 text-center shadow-[0_5px_0_#141018]"
              >
                <div className="font-display text-2xl sm:text-3xl text-[#ffda3e]">
                  {stat.value}
                </div>
                <div className="mt-0.5 text-[11px] font-bold uppercase tracking-widest text-white/80">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right column: 4 stacked rounded cards echoing reference vertical list */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          {featured.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                trackEvent("lotl_inspect", { id: item.id, name: item.fullSet || item.name });
                setSelected(item);
              }}
              className="group flex items-center gap-5 rounded-3xl border-[3px] border-[#141018] bg-[#531ec7] p-3.5 text-left shadow-[0_6px_0_#141018] transition-transform hover:-translate-y-1 cursor-pointer"
            >
              <img
                src={item.image}
                alt={item.name}
                width={88}
                height={88}
                className="h-20 w-20 sm:h-22 sm:w-22 shrink-0 rounded-2xl border-2 border-[#141018] transition-transform group-hover:scale-105"
              />
              <div className="min-w-0 flex-1">
                <div className="font-display text-2xl sm:text-3xl text-[#ffda3e]">
                  {item.fullSet || item.name}
                </div>
                <p className="mt-1 truncate text-xs font-bold uppercase tracking-wider text-white/75">
                  #{item.id} · {item.outfit} + {item.headwear}
                </p>
              </div>
              <span className="pr-2 text-lg text-white/50 group-hover:text-[#ffda3e] transition-colors">
                →
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Interactive horizontal preview strip with custom branded Lotls scrollbar */}
      <div className="mx-auto mt-20 max-w-[1440px] px-4 sm:px-8">
        <p className="mb-6 text-center text-xs font-bold uppercase tracking-[0.22em] text-white/75">
          Tap any Lotl to inspect traits
        </p>
        <div className="lotls-scrollbar flex items-center justify-start xl:justify-center gap-4 overflow-x-auto pb-5 pt-2 snap-x">
          {carousel.map((item, idx) => {
            const offset = idx - 3;
            const scale =
              Math.abs(offset) === 0
                ? "sm:scale-100"
                : Math.abs(offset) === 1
                ? "sm:scale-105"
                : "sm:scale-110";
            return (
              <button
                key={item.id}
                onClick={() => {
                  trackEvent("lotl_inspect", { id: item.id, name: item.name });
                  setSelected(item);
                }}
                className={`group shrink-0 snap-center overflow-hidden rounded-2xl border-[3px] border-[#141018] shadow-[0_8px_0_rgba(20,16,24,0.45)] transition-transform duration-200 hover:-translate-y-2 hover:z-20 cursor-pointer ${scale}`}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  width={156}
                  height={156}
                  className="h-36 w-36 sm:h-40 sm:w-40 block"
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Trait Inspector Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141018]/80 backdrop-blur-sm p-4"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative w-full max-w-lg overflow-hidden rounded-3xl border-[3px] border-[#141018] bg-[#141018] shadow-[0_12px_0_rgba(0,0,0,0.4)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelected(null)}
              aria-label="Close trait view"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#141018] bg-[#141018]/80 text-white hover:bg-[#ffda3e] hover:text-[#141018] transition-colors cursor-pointer"
            >
              ✕
            </button>
            <img
              src={selected.image}
              alt={selected.name}
              className="aspect-square w-full max-h-[360px] object-contain bg-[#6d30eb]"
            />
            <div className="p-6">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-3xl text-[#ffda3e]">
                  {selected.name}
                </h3>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                {[
                  ["Background", selected.background],
                  ["Outfit", selected.outfit],
                  ["Headwear", selected.headwear],
                  ["Eyes", selected.eyes],
                  ["Mouth", selected.mouth],
                  ["Body", "Obsidian Black"],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-white/10 bg-white/5 px-3 py-2"
                  >
                    <div className="text-[10px] font-bold uppercase tracking-wider text-white/50">
                      {label}
                    </div>
                    <div className="mt-0.5 font-semibold text-white">{val}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
