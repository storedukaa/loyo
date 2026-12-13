import type { Metadata, Viewport } from "next";
import { Funnel_Display, Funnel_Sans } from "next/font/google";
import { site } from "@/config/site";
import "./globals.css";

const titre = Funnel_Display({ variable: "--font-titre", subsets: ["latin"], display: "swap" });
const texte = Funnel_Sans({ variable: "--font-texte", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: `${site.nom}, ${site.slogan.toLowerCase()}`, template: `%s | ${site.nom}` },
  description: site.description,
  applicationName: site.nom,
};

export const viewport: Viewport = { themeColor: "#f7f7f4", colorScheme: "light" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${titre.variable} ${texte.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a href="#contenu" className="lien-evitement">
          Aller au contenu
        </a>
        {children}
      </body>
    </html>
  );
}
