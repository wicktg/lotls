"use client";

import { useState } from "react";
import { FAQS } from "@/lib/site";
import { trackEvent } from "@/lib/track";

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="relative bg-[#ffda3e] border-t-4 border-[#141018] py-24 sm:py-28 px-6 sm:px-8"
    >
      <div className="mx-auto max-w-4xl">
        <h2 className="font-display mb-12 text-center text-4xl sm:text-6xl text-[#6d30eb]">
          Frequently Asked Questions
        </h2>

        <div className="flex flex-col gap-4">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border-[3px] border-[#141018] bg-[#fff6d1] shadow-[0_5px_0_rgba(20,16,24,0.9)]"
              >
                <button
                  onClick={() => {
                    if (!isOpen) trackEvent("faq_open", { question: item.q });
                    setOpenIdx(isOpen ? null : idx);
                  }}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer"
                >
                  <span className="font-display text-xl sm:text-2xl text-[#6d30eb] leading-snug">
                    {item.q}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-[#141018] bg-[#6d30eb] text-xl font-bold text-white transition-transform duration-200 ${
                      isOpen ? "rotate-45" : "rotate-0"
                    }`}
                  >
                    +
                  </span>
                </button>
                <div className="faq-content" data-open={isOpen}>
                  <div className="faq-inner">
                    <p className="px-6 pb-6 text-sm sm:text-base leading-relaxed text-[#141018]/85">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
