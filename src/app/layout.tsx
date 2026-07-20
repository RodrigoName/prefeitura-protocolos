import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Vale Verde | Sistema de Protocolos e Ouvidoria",
  description:
    "Portal do cidadão para abertura e acompanhamento de protocolos, reclamações, denúncias e sugestões junto à Prefeitura Municipal de Vale Verde. Projeto de portfólio desenvolvido por Rodrigo Ferreira da Silva.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="flex min-h-screen flex-col antialiased">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
