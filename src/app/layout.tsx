import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "Rossignol Karaoke - Réservation en ligne",
    template: "%s | Rossignol Karaoke",
  },
  description: "Réservez votre salle de karaoké privative à Lomé, Togo. 3 salles de 1 à 30 personnes. Réservation en ligne 24h/24.",
  keywords: ["karaoke", "karaoké", "Lomé", "Togo", "réservation", "salle privative", "fête", "anniversaire"],
  authors: [{ name: "Rossignol Karaoke" }],
  creator: "Rossignol Karaoke",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: "https://rossignolkaraoke.com",
    siteName: "Rossignol Karaoke",
    title: "Rossignol Karaoke - Réservation en ligne",
    description: "Réservez votre salle de karaoké privative à Lomé, Togo. 3 salles de 1 à 30 personnes.",
    images: [
      {
        url: "/logo-color.png",
        width: 800,
        height: 400,
        alt: "Rossignol Karaoke",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rossignol Karaoke - Réservation en ligne",
    description: "Réservez votre salle de karaoké privative à Lomé, Togo.",
    images: ["/logo-color.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.png", type: "image/png" },
    ],
    apple: [
      { url: "/apple-icon.png", type: "image/png" },
    ],
  },
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
