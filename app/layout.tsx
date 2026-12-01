import type { Metadata } from "next";
import localFont from "next/font/local";

const inter = localFont({
  src: "./fonts/inter/Inter-Variable.ttf",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "UVI | FORMS",
  description: "Plataforma UViform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}