"use client";

import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { gameService } from "@/lib/game";
import { useI18n } from "@/lib/i18n";
import { startNavigationProgress } from "@/lib/navigation-progress-events";

export type GameSnapshot = Awaited<ReturnType<typeof gameService.getSnapshot>>;

export function useGameSnapshot() {
  const { language } = useI18n();
  const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useLayoutEffect(() => {
    if (isLoading) return startNavigationProgress();
  }, [isLoading]);

  const refresh = useCallback(async () => {
    const finish = startNavigationProgress();

    try {
      const nextSnapshot = await gameService.initialize(undefined, language);
      setSnapshot(nextSnapshot);
      setError(null);
      return nextSnapshot;
    } catch (caughtError) {
      const nextError =
        caughtError instanceof Error
          ? caughtError
          : new Error("Failed to load local game data.");
      setError(nextError);
      throw nextError;
    } finally {
      setIsLoading(false);
      finish();
    }
  }, [language]);

  useEffect(() => {
    let isActive = true;

    async function loadSnapshot() {
      try {
        const nextSnapshot = await gameService.initialize(undefined, language);

        if (!isActive) {
          return;
        }

        setSnapshot(nextSnapshot);
        setError(null);
      } catch (caughtError) {
        if (!isActive) {
          return;
        }

        setError(
          caughtError instanceof Error
            ? caughtError
            : new Error("Failed to load local game data."),
        );
      } finally {
        if (isActive) {
          setIsLoading(false);
        }

      }
    }

    loadSnapshot();

    return () => {
      isActive = false;
    };
  }, [language]);

  return {
    error,
    isLoading,
    refresh,
    snapshot,
  };
}
