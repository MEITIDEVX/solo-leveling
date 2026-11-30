"use client";

import dynamic from "next/dynamic";
import AppLoadingScreen from "@/components/app-loading-screen";

const AppWrapper = dynamic(() => import("@/components/app-wrapper"), {
  loading: () => (
    <AppLoadingScreen message="Awakening hunter system" variant="fullscreen" />
  ),
  ssr: false,
});

export default function AppProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppWrapper>{children}</AppWrapper>;
}
