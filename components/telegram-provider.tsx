"use client";

import dynamic from "next/dynamic";
import AppLoadingScreen from "@/components/app-loading-screen";

const AppProvider = dynamic(() => import("@/components/app-wrapper"), {
  loading: () => (
    <AppLoadingScreen message="Awakening hunter system" variant="fullscreen" />
  ),
  ssr: false,
});

export default function TelegramProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppProvider>{children}</AppProvider>;
}
