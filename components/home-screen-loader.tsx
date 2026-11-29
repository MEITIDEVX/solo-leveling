"use client";

import dynamic from "next/dynamic";
import { RouteLoading } from "@/components/navigation-progress";

const HomeScreen = dynamic(() => import("@/components/home-screen"), {
  loading: RouteLoading,
  ssr: false,
});

export default HomeScreen;
