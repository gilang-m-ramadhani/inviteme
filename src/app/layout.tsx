import type { Metadata } from "next";
import { Merriweather, Raleway, Fira_Code } from "next/font/google";
import "./globals.css";
import { InvitmeProvider } from "@/context/InvitmeContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DevToolsPanel } from "@/components/DevToolsPanel";

const merriweather = Merriweather({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-merriweather",
  display: "swap",
});

const raleway = Raleway({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-raleway",
  display: "swap",
});

const firaCode = Fira_Code({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-fira-code",
  display: "swap",
});

export const metadata: Metadata = {
  title: "inviteme — Undangan Digital",
  description:
    "Buat undangan digital untuk pernikahan, ulang tahun, aqiqah, wisuda, dan acara kolega.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
} & { children: React.ReactNode }>) {
  return (
    <html
      lang="id"
      data-theme="light"
      className={`${merriweather.variable} ${raleway.variable} ${firaCode.variable}`}
    >
      <body className="min-h-dvh flex flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 gl-btn-secondary text-sm"
        >
          Lewati ke konten utama
        </a>
        <InvitmeProvider>
          <Navbar />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
          <DevToolsPanel />
        </InvitmeProvider>
      </body>
    </html>
  );
}
