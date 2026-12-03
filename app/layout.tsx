import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const inter = localFont({
  src: "./fonts/inter/Inter-Variable.ttf",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "UVI | FORMS",
  description: "Plataforma UViform",
  icons: {
    icon: "/LogoUViform.svg",
    apple: "/LogoUViform.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={inter.variable} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}