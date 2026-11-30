import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UVI | FORMULARIOS",
  description: "Encuentra la protección que acompaña tus planes con UVI, Universal Vida Integral.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
