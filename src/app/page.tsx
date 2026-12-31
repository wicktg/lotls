"use client";

import { useState } from "react";
import { HeaderAndRail } from "@/components/HeaderAndRail";
import { HeroSection } from "@/components/HeroSection";
import { ShowcaseSection } from "@/components/ShowcaseSection";
import { MintSection } from "@/components/MintSection";
import { RoadmapSection } from "@/components/RoadmapSection";
import { FaqSection } from "@/components/FaqSection";
import { Footer } from "@/components/Footer";
import { WalletModal } from "@/components/WalletModal";

export default function HomePage() {
  const [walletOpen, setWalletOpen] = useState(false);

  return (
    <main className="min-h-screen w-full bg-[#6d30eb]">
      <HeaderAndRail />
      <HeroSection onConnectClick={() => setWalletOpen(true)} />
      <ShowcaseSection />
      <MintSection />
      <RoadmapSection />
      <FaqSection />
      <Footer />
      <WalletModal open={walletOpen} onClose={() => setWalletOpen(false)} />
    </main>
  );
}
