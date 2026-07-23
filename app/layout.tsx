import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Word LED — práctica de inglés",
  description: "Lector compacto que avanza palabra por palabra con tu voz.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
