import type { Metadata } from "next";
import CierreFlow from "@/components/cierre/CierreFlow";

export const metadata: Metadata = {
  title: "Cierre de turno | UVI FORMS",
  robots: { index: false, follow: false },
};

export default function CierrePage() {
  return <CierreFlow />;
}
