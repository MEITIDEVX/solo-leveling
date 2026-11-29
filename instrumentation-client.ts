import { retrieveLaunchParams } from "@telegram-apps/sdk";
import { mockEnv } from "./mockEnv";
import { init } from "./init";
import { ROUTE_TRANSITION_START } from "./lib/navigation-progress-events";

export function onRouterTransitionStart(
  href: string,
  type: "push" | "replace" | "traverse",
) {
  const target = new URL(href, location.href);
  if (target.origin !== location.origin) return;
  // During a history traversal the address bar already shows the destination.
  if (
    type !== "traverse" &&
    target.pathname === location.pathname &&
    target.search === location.search
  ) {
    return;
  }
  window.dispatchEvent(new Event(ROUTE_TRANSITION_START));
}

mockEnv().then(() => {
  try {
    const launchParams = retrieveLaunchParams();
    const { tgWebAppPlatform: platform } = launchParams;
    const debug =
      (launchParams.tgWebAppStartParam || "").includes("debug") ||
      process.env.NODE_ENV === "development";

    init({
      debug,
      eruda: debug && ["ios", "android"].includes(platform),
      mockForMacOS: platform === "macos",
    });
  } catch (error) {
    console.error(error);
  }
});

