export type TrackEventName =
  | "page_view"
  | "fcfs_click"
  | "explore_click"
  | "x_click"
  | "lotl_inspect"
  | "faq_open";

export function trackEvent(
  event: TrackEventName,
  meta?: Record<string, string | number | boolean>
) {
  if (typeof window === "undefined") return;
  const body = JSON.stringify({ event, meta: meta ?? {} });

  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon("/api/track", blob)) return;
    }
  } catch {
    // Fall through to keepalive fetch
  }

  fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {});
}
