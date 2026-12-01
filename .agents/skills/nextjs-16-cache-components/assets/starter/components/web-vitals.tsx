"use client";

import { useReportWebVitals } from "next/web-vitals";

/**
 * Sends real-user Core Web Vitals (LCP, INP, CLS, plus FCP/TTFB) to /api/vitals. sendBeacon survives
 * page unload and does not block the main thread; fetch with keepalive is the fallback.
 */
export function WebVitals() {
  useReportWebVitals((metric) => {
    const body = JSON.stringify({
      id: metric.id,
      name: metric.name,
      value: metric.value,
      rating: metric.rating,
      navigationType: metric.navigationType,
      path: window.location.pathname,
    });
    if (!navigator.sendBeacon?.("/api/vitals", body)) {
      void fetch("/api/vitals", { method: "POST", body, keepalive: true });
    }
  });
  return null;
}
