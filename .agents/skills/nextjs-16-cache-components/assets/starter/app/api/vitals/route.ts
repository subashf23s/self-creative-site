/**
 * Receives Web Vitals beacons. Forward to your analytics or logging pipeline here. Keep it cheap and
 * always answer 204: a monitoring endpoint must never break the page that reports to it.
 */
const ALLOWED = new Set(["LCP", "INP", "CLS", "FCP", "TTFB"]);

export async function POST(request: Request) {
  try {
    const metric = (await request.json()) as { name?: string; value?: number; rating?: string; path?: string };
    if (metric.name && ALLOWED.has(metric.name) && typeof metric.value === "number") {
      console.log("[web-vitals]", metric.name, Math.round(metric.value * 100) / 100, metric.rating, metric.path);
    }
  } catch {
    // ignore malformed beacons
  }
  return new Response(null, { status: 204 });
}
