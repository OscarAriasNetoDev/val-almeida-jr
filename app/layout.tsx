import type { Metadata } from "next";
import { Cormorant_Garamond, Hanken_Grotesk } from "next/font/google";
import "./globals.css";
import { LangProvider } from "@/components/LangProvider";
import { NOME } from "@/lib/contato";

// next/font baixa as fontes no build e as serve junto do site: sem pedido a
// terceiros e sem o texto "pular" quando elas chegam.
const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500"], variable: "--fonte-serif" });
const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--fonte-sans" });

export const metadata: Metadata = {
  title: NOME,
  description:
    "Escritório de arte dedicado à arte moderna e contemporânea desde 1987. Artistas, acervo e contato.",
  openGraph: {
    title: NOME,
    description: "Arte moderna e contemporânea. Uma seleção reunida desde 1987.",
    locale: "pt_BR",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // O LangProvider troca o lang depois da montagem.
    <html lang="pt-BR" className={`${serif.variable} ${sans.variable}`} data-scroll-behavior="smooth">
      <body>
        <LangProvider>{children}</LangProvider>
      </body>
    </html>
  );
}
