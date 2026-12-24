import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Playfair_Display, Inter, Allura } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant"
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair"
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter"
});

const allura = Allura({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-allura"
});

export const metadata: Metadata = {
  title: "RIVER — AN UNIVERSE MADE FOR YOU",
  description: "An enchanted rose garden written for River (Irmak), by Rishii.",
  robots: { index: false, follow: false, nocache: true }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${playfair.variable} ${inter.variable} ${allura.variable}`}>
      <body className="bg-burgundy text-ivory font-body antialiased selection:bg-velvet/60 selection:text-ivory">
        {children}
      </body>
    </html>
  );
}
