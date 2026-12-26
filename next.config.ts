import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

export default function nextConfig(phase: string): NextConfig {
  return {
    typescript: {
      tsconfigPath:
        phase === PHASE_PRODUCTION_BUILD ? "tsconfig.build.json" : "tsconfig.json",
    },
  };
}
