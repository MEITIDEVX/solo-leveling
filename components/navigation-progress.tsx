"use client";

import { Gem } from "lucide-react";
import { useEffect, useLayoutEffect, useOptimistic, useSyncExternalStore } from "react";
import { useI18n } from "@/lib/i18n";
import {
  hasPendingLoads,
  ROUTE_TRANSITION_START,
  startNavigationProgress,
  subscribeToLoads,
} from "@/lib/navigation-progress-events";

export function RouteLoading() {
  useLayoutEffect(() => startNavigationProgress(), []);

  return (
    <div aria-hidden="true" className="mx-auto max-w-md space-y-4 px-3 py-5">
      <div className="h-7 w-1/3 rounded-lg bg-slate-800/60" />
      <div className="h-32 rounded-2xl border border-slate-800/80 bg-[#07111f]/70" />
      <div className="h-20 rounded-2xl border border-slate-800/80 bg-[#07111f]/70" />
    </div>
  );
}

export default function NavigationProgress() {
  const { t } = useI18n();
  const [isNavigating, setNavigating] = useOptimistic(false);
  const isLoading = useSyncExternalStore(subscribeToLoads, hasPendingLoads, () => false);
  const isBusy = isNavigating || isLoading;

  useEffect(() => {
    // The router emits this within its React transition. The optimistic state
    // clears on commit or interruption, including back/forward navigation.
    const onRouteStart = () => setNavigating(true);
    window.addEventListener(ROUTE_TRANSITION_START, onRouteStart);
    return () => window.removeEventListener(ROUTE_TRANSITION_START, onRouteStart);
  }, [setNavigating]);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[200]">
      <span className="sr-only" role="status">
        {isBusy ? t("common.loading") : ""}
      </span>
      {isBusy && (
        <div aria-hidden="true">
          <div className="h-0.5 overflow-hidden bg-blue-950">
            <div className="solo-route-trail h-full w-1/2 bg-linear-to-r from-blue-600 via-cyan-200 to-violet-400" />
          </div>
          <div className="solo-route-badge mx-auto mt-[calc(env(safe-area-inset-top)+0.75rem)] flex w-fit items-center gap-3 rounded-2xl border border-sky-400/40 bg-[#081526]/95 py-2 ps-2.5 pe-4 text-sm font-medium text-sky-50 shadow-[0_8px_24px_#02071399,inset_0_1px_0_#b7e5ff24]">
            <span className="relative grid size-8 place-items-center rounded-full bg-radial from-blue-500/30 to-transparent">
              <span className="absolute inset-0 rounded-full border border-transparent border-t-cyan-200 border-e-violet-400 motion-safe:animate-[spin_1.4s_linear_infinite]" />
              <Gem className="size-4 fill-blue-400/25 text-cyan-200 drop-shadow-[0_0_5px_#60a5fa]" />
            </span>
            {t("common.loading")}
          </div>
        </div>
      )}
    </div>
  );
}
