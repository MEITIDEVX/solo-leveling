import "./globals.css";
import type { Viewport } from "next";
import { Toaster } from "sonner";
import AppProvider from "@/components/app-provider";

export const metadata = {
  title: "Solo Leveling",
  description: "Track quests and hunter progress offline.",
};

export const viewport: Viewport = {
  themeColor: "#030914",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr">
      <body className="font-sans antialiased dark">
        <AppProvider>{children}</AppProvider>
        <Toaster />
      </body>
    </html>
  );
}
