import type { Metadata } from "next";
import { WalletChecker } from "@/components/WalletChecker";

export const metadata: Metadata = {
  title: "Lotls | Checker",
  description: "Check EVM wallet eligibility for Lotls on Ink Chain.",
};

export default function CheckerPage() {
  return <WalletChecker />;
}
