"use client";

import { useEffect, useRef, useState } from "react";
import { ROADMAP_STEPS, SITE } from "@/lib/site";
import { trackEvent } from "@/lib/track";
import { XIcon } from "./XIcon";

export function RoadmapSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const start = vh * 0.65;
      const total = Math.max(1, rect.height - vh * 0.25);
      const raw = (start - rect.top) / total;
      setProgress(Math.max(0, Math.min(1, raw)));
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section
      id="roadmap"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#141018] border-t-4 border-[#141018] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-5xl px-6 sm:px-8">
        <div className="mb-16 sm:mb-24 text-center">
          <h2 className="font-display text-5xl sm:text-6xl text-white">
            Roadmap
          </h2>
          <p className="mt-3 text-sm sm:text-base text-white/65">
            Scroll through every milestone for Lotls on {SITE.chain}.
          </p>
        </div>

        <div className="relative">
          {/* Center vertical timeline rail (left-aligned on mobile, centered on md+) */}
          <div
            aria-hidden="true"
            className="absolute left-4 top-0 bottom-0 w-1 rounded-full bg-white/15 md:left-1/2 md:-translate-x-1/2"
          />
          <div
            aria-hidden="true"
            className="absolute left-4 top-0 w-1 rounded-full md:left-1/2 md:-translate-x-1/2 transition-[height] duration-150"
            style={{
              height: `${progress * 100}%`,
              background:
                "linear-gradient(180deg, #6d30eb 0%, #c084fc 45%, #ffda3e 100%)",
            }}
          />

          <div className="flex flex-col gap-16 sm:gap-24">
            {ROADMAP_STEPS.map((step, i) => {
              const threshold = i / ROADMAP_STEPS.length;
              const active = i === 0 || progress >= threshold * 0.85;
              const imageRight = i % 2 === 0;

              return (
                <div
                  key={step.pct}
                  className={`relative grid grid-cols-1 items-center gap-8 pl-12 md:grid-cols-2 md:gap-16 md:pl-0 transition-opacity duration-500 ${
                    active ? "opacity-100" : "opacity-65"
                  }`}
                >
                  {/* Milestone dot node */}
                  <div
                    aria-hidden="true"
                    className={`absolute left-[9px] top-3 md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 h-4.5 w-4.5 rounded-full border-[3px] transition-all duration-300 ${
                      active
                        ? "border-white bg-[#ffda3e] scale-115 shadow-[0_0_16px_rgba(255,218,62,0.6)]"
                        : "border-white/30 bg-[#141018]"
                    }`}
                  />

                  {/* Text block */}
                  <div
                    className={`${
                      imageRight
                        ? "md:text-right md:pr-4 md:order-1"
                        : "md:text-left md:pl-4 md:order-2"
                    }`}
                  >
                    <h3 className="font-display text-3xl sm:text-4xl text-[#ffda3e] leading-snug">
                      {step.title}
                    </h3>
                    <p className="mt-3 text-sm sm:text-base leading-relaxed text-white/75">
                      {step.desc}
                    </p>
                    {step.showXLink && (
                      <a
                        href={SITE.xUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent("x_click", { location: "roadmap" })}
                        className="mt-4 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#ffda3e] hover:text-white transition-colors"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          Follow us on <XIcon className="h-3.5 w-3.5" /> ↗
                        </span>
                      </a>
                    )}
                  </div>

                  {/* Art card */}
                  <div
                    className={`${
                      imageRight ? "md:pl-4 md:order-2" : "md:pr-4 md:order-1"
                    }`}
                  >
                    <div className="overflow-hidden rounded-3xl border-[3px] border-white/15 bg-[#1d1824] p-2.5 max-w-[300px] md:max-w-[320px] shadow-xl">
                      <img
                        src={step.image}
                        alt={step.alt}
                        width={300}
                        height={300}
                        className="w-full aspect-square rounded-2xl border-2 border-[#141018] block"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
