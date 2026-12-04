import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const inter = localFont({
  src: "./fonts/inter/Inter-Variable.ttf",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "UVI | FORMS",
  description: "Plataforma UViform",
  // Íconos: app/favicon.ico, app/icon.png y app/apple-icon.png (convención de archivos de Next).
};

export const viewport: Viewport = {
  themeColor: "#081828",
  viewportFit: "cover",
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