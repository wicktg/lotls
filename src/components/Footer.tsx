"use client";

import { SITE } from "@/lib/site";
import { trackEvent } from "@/lib/track";
import { XIcon } from "./XIcon";

export function Footer() {
  return (
    <footer className="bg-[#141018] border-t-4 border-[#141018] px-6 sm:px-8 py-12">
      <div className="mx-auto flex max-w-4xl flex-col items-center text-center gap-4">
        <a
          href="#top"
          className="font-display lotls-gradient-text text-4xl sm:text-5xl leading-none tracking-wider transition-transform hover:scale-105"
        >
          LOTLS
        </a>

        <p className="text-xs sm:text-sm font-semibold tracking-wide text-white/70">
          1,234 Doodle Axolotls on {SITE.chain}
        </p>

        {/* ONLY official X social icon link (no Discord or other platforms) */}
        <a
          href={SITE.xUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Follow Lotls on X"
          onClick={() => trackEvent("x_click", { location: "footer" })}
          className="mt-1 inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 border-white/15 bg-white/5 text-white hover:border-[#ffda3e] hover:bg-[#ffda3e] hover:text-[#141018] transition-colors"
        >
          <XIcon className="h-4.5 w-4.5" />
        </a>

        <p className="mt-3 text-xs text-white/40">
          © 2026 Lotls. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
