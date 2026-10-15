import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Atelier Horloger | Reference 0001, taken apart",
  description:
    "An automatic watch shown one component at a time: crystal, bezel, hands, dial, crown, caseback, rotor, gear train and movement.",
  openGraph: {
    title: "Atelier Horloger | Reference 0001, taken apart",
    description: "Scroll through the anatomy of a mechanical watch in 3D.",
    images: ["/images/watch-poster.webp"],
  },
};

export const viewport: Viewport = {
  themeColor: "#090A0B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:bg-ivory focus:px-4 focus:py-2 focus:text-obsidian"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
