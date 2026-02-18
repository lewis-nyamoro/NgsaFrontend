import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "./globals.css";
import { Providers } from "../src/providers/Providers";

export const metadata: Metadata = {
  title: "NGSA - Gestion Autonome d'Entreprise",
  description: "Plateforme SAAS de gestion autonome d'entreprise avec intégration IA",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body style={{ fontFamily: '"Inter Variable", "Inter", "Roboto", "Helvetica", "Arial", sans-serif' }} suppressHydrationWarning>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
