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

