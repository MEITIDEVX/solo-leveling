export const ROUTE_TRANSITION_START = "solo-route-transition-start";

const loads = new Set<symbol>();
const listeners = new Set<() => void>();

export function subscribeToLoads(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function hasPendingLoads() {
  return loads.size > 0;
}

export function startNavigationProgress() {
  const id = Symbol();
  loads.add(id);
  if (loads.size === 1) listeners.forEach((listener) => listener());

  return () => {
    if (loads.delete(id) && loads.size === 0) {
      listeners.forEach((listener) => listener());
    }
  };
}
