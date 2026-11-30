"use client";

import { useEffect, useState } from "react";
import AppLoadingScreen from "@/components/app-loading-screen";
import BottomNavigation from "@/components/bottom-navigation";
import NavigationProgress from "@/components/navigation-progress";
import { I18nProvider, translateGameText, useI18n } from "@/lib/i18n";
import { gameService } from "@/lib/game";
import { subscribeToDailyQuestWidgets } from "@/lib/game/widget-snapshot";

export default function AppWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <I18nProvider>
      <BootstrappedApp>{children}</BootstrappedApp>
    </I18nProvider>
  );
}

function BootstrappedApp({
  children,
}: {
  children: React.ReactNode;
}) {
  const { hasLanguagePreference, isLoadingLanguage, language } = useI18n();
  const [hasBooted, setHasBooted] = useState(false);

  useEffect(() => {
    if (isLoadingLanguage || !hasLanguagePreference || hasBooted) {
      return;
    }

    let isActive = true;

    async function bootLocalGame() {
      await gameService.initialize(language);
      await gameService.applyMissedDailyPenalties();
      await gameService.evaluateBossDeadlines();
      await gameService.evaluateAvoidanceDeadlines();
    }

    bootLocalGame()
      .then(() => {
        if (isActive) {
          setHasBooted(true);
        }
      })
      .catch((error) => {
        console.error("Failed to initialize local game data", error);
        if (isActive) {
          setHasBooted(true);
        }
      });

    return () => {
      isActive = false;
    };
  }, [hasBooted, hasLanguagePreference, isLoadingLanguage, language]);

  useEffect(() => {
    if (!hasBooted) return;
    return subscribeToDailyQuestWidgets(
      language,
      (title) => translateGameText(title, language) ?? title,
    );
  }, [hasBooted, language]);

  if (isLoadingLanguage || !hasLanguagePreference || !hasBooted) {
    return (
      <AppLoadingScreen message="Loading hunter progress" variant="fullscreen" />
    );
  }

  return (
    <div className="min-h-svh bg-background pb-28 text-foreground">
      <NavigationProgress />
      {children}
      <BottomNavigation />
    </div>
  );
}
