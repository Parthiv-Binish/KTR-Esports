import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/app-shell";

export const metadata: Metadata = {
  title: { default: "KTR Esports | Free Fire Tournaments & Custom Rooms", template: "%s · KTR Esports" },
  description: "Compete in Free Fire tournaments, follow match results, discover players and request custom rooms with Kanthari Gaming.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><AppShell>{children}</AppShell></body>
    </html>
  );
}