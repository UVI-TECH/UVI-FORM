import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const inter = localFont({
  src: [
    { path: "./fonts/inter/Inter-Variable.ttf", style: "normal" },
    { path: "./fonts/inter/Inter-Italic-Variable.ttf", style: "italic" },
  ],
  weight: "100 900",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "UVI | FORMULARIOS",
  description: "Encuentra la protección que acompaña tus planes con UVI, Universal Vida Integral.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${inter.variable} antialiased`}>
      <body className="grid min-h-dvh place-items-center bg-bg font-sans text-texto">
        {children}
      </body>
    </html>
  );
}
