import type { Metadata, Viewport } from "next";
import { Architects_Daughter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const displayFont = Architects_Daughter({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

const sansFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Lotls",
  description:
    "Lotls is a clean, minimalist collection of 1,234 pure-vector doodle axolotls on Ink Chain, featuring 136 traits and 9 one-of-one Epic and Legendary full sets.",
  icons: {
    icon: "/assets/lotls-logo-rounded.svg",
    apple: "/assets/lotls-logo.png",
  },
  openGraph: {
    title: "Lotls",
    description:
      "Clean pure-vector doodle axolotls built natively for Ink Chain.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#6d30eb",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${displayFont.variable} ${sansFont.variable}`}>
      <body>{children}</body>
    </html>
  );
}
