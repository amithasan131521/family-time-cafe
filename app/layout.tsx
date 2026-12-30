import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Family Time Cafe",
  description: "Rural Bengali warmth, modern taste.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-cream text-charcoal font-body antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}