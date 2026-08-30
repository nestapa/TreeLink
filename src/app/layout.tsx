import type { Metadata, Viewport } from "next";
import { Toaster } from "react-hot-toast";
import { getAppName } from "@/lib/env";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  title: `${getAppName()} | Platform Tautan Bersarang & Bio Sosial`,
  description: "Buat pohon tautan bio mobile-first yang menakjubkan dengan subhalaman bersarang, pintasan WhatsApp, tampilan proyek, dan tema kustom.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-zinc-50 text-zinc-900">
        {children}
        <Toaster
          position="bottom-center"
          toastOptions={{
            style: {
              background: "#ffffff",
              color: "#18181b",
              border: "1px solid #e4e4e7",
            },
          }}
        />
      </body>
    </html>
  );
}
