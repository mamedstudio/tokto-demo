import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TOKTO — Financial Intelligence Engine",
  description: "Demo do motor financeiro-promocional Tokto",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
