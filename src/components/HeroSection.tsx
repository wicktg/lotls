"use client";

import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";
import { trackEvent } from "@/lib/track";

export function HeroSection() {
  const [closedOpen, setClosedOpen] = useState(false);

  useEffect(() => {
    if (!closedOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setClosedOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closedOpen]);
  return (
    <section
      id="top"
      className="relative flex min-h-[780px] h-[100svh] max-h-[1040px] w-full items-center justify-center overflow-hidden bg-[#6d30eb] px-5 sm:px-6 pt-24 pb-20"
    >
      {/* Subtle radial glow for depth without clutter */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 45%, rgba(167,139,250,0.28) 0%, rgba(109,48,235,0) 70%)",
        }}
      />

      {/* 4 corner-peeking Lotls characters mirroring reference video composition */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute -top-20 -left-16 md:-top-16 md:-left-12 w-44 md:w-56 float-a opacity-95"
        style={{ "--rot": "138deg" } as React.CSSProperties}
      >
        <img
          src="/assets/lotls/199.svg"
          alt=""
          className="w-full rounded-3xl border-[3px] border-[#141018] shadow-[0_8px_0_rgba(20,16,24,0.35)]"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute -top-20 -right-16 md:-top-16 md:-right-12 w-44 md:w-56 float-b opacity-95"
        style={{ "--rot": "-140deg" } as React.CSSProperties}
      >
        <img
          src="/assets/lotls/300.svg"
          alt=""
          className="w-full rounded-3xl border-[3px] border-[#141018] shadow-[0_8px_0_rgba(20,16,24,0.35)]"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 -left-8 sm:left-6 md:left-16 w-32 sm:w-52 md:w-60 float-b"
        style={{ "--rot": "8deg" } as React.CSSProperties}
      >
        <img
          src="/assets/lotls/146.svg"
          alt=""
          className="w-full rounded-3xl border-[3px] border-[#141018] shadow-[0_10px_0_rgba(20,16,24,0.4)]"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 -right-8 sm:right-6 md:right-16 w-32 sm:w-52 md:w-60 float-a"
        style={{ "--rot": "-8deg" } as React.CSSProperties}
      >
        <img
          src="/assets/lotls/1068.svg"
          alt=""
          className="w-full rounded-3xl border-[3px] border-[#141018] shadow-[0_10px_0_rgba(20,16,24,0.4)]"
        />
      </div>

      {/* Centered Hero Content */}
      <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center text-center">
        <h1 className="font-display lotls-gradient-text text-7xl sm:text-9xl md:text-[10.5rem] leading-[0.9] tracking-wider select-none drop-shadow-[0_6px_0_rgba(20,16,24,0.35)]">
          LOTLS
        </h1>

        <p className="font-display mt-6 max-w-md sm:max-w-lg text-xl sm:text-3xl text-white/95 leading-snug">
          1,234 doodle axolotls on {SITE.chain}
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => {
              trackEvent("fcfs_click", { location: "hero" });
              setClosedOpen(true);
            }}
            className="doodle-btn rounded-full bg-[#ffda3e] px-8 py-3.5 text-sm sm:text-base font-extrabold uppercase tracking-wider text-[#141018] cursor-pointer"
          >
            Apply for FCFS
          </button>
          <a
            href="#collection"
            onClick={() => trackEvent("explore_click", { location: "hero" })}
            className="inline-flex items-center gap-2 rounded-full border-2 border-white/40 bg-white/10 backdrop-blur-sm px-6 py-3.5 text-sm font-bold text-white hover:border-[#ffda3e] hover:text-[#ffda3e] transition-colors"
          >
            Explore Lotls ↓
          </a>
        </div>
      </div>

      {closedOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Applications are closed"
          onClick={() => setClosedOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 50,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            backgroundColor: "rgba(20, 16, 24, 0.45)",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "360px",
              borderRadius: "24px",
              border: "2px solid #141018",
              backgroundColor: "#6d30eb",
              padding: "36px 28px",
              textAlign: "center",
            }}
          >
            <p
              className="font-display"
              style={{
                margin: 0,
                fontSize: "28px",
                lineHeight: 1.2,
                color: "#ffda3e",
              }}
            >
              Applications are closed.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
