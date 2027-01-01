"use client";

import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";
import { trackEvent } from "@/lib/track";
import { XIcon } from "./XIcon";

export function HeaderAndRail() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? "bg-[#141018]/85 backdrop-blur-md border-b border-white/10 py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="relative mx-auto flex min-h-10 max-w-6xl items-center justify-end px-5 sm:px-8">
        <nav className="absolute left-1/2 -translate-x-1/2 flex items-center gap-6 sm:gap-8 text-sm font-semibold text-white/85">
          <a href="#mint" className="hover:text-[#ffda3e] transition-colors">
            Mint
          </a>
          <a href="#roadmap" className="hover:text-[#ffda3e] transition-colors">
            Roadmap
          </a>
          <a href="#faq" className="hover:text-[#ffda3e] transition-colors">
            FAQ
          </a>
        </nav>

        <a
          href={SITE.xUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Follow Lotls on X"
          onClick={() => trackEvent("x_click", { location: "header" })}
          className="relative z-10 hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#141018] bg-[#141018] text-white hover:bg-[#ffda3e] hover:text-[#141018] transition-colors"
        >
          <XIcon className="h-4 w-4" />
        </a>
      </div>
    </header>
  );
}
