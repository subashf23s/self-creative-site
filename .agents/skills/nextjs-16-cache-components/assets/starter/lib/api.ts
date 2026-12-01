import "server-only";

/**
 * Server-side API client. Caching is NOT done here: wrap the calling function in "use cache" with
 * cacheLife/cacheTag so the policy is visible where the data is used.
 *
 * What it adds over bare fetch: a base URL, a hard timeout (a hung backend must not hold a streamed
 * response open), bounded retries with backoff for idempotent GETs, and typed errors.
 */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const BASE_URL = process.env.API_BASE_URL ?? "http://localhost:4000";
const TIMEOUT_MS = 5_000;
const RETRY_STATUSES = new Set([502, 503, 504]);

type ApiInit = Omit<RequestInit, "signal" | "body"> & {
  body?: unknown;
  /** Extra headers, e.g. Authorization. Never forward the browser's whole cookie header. */
  headers?: Record<string, string>;
  retries?: number;
};

export async function apiFetch<T>(path: string, init: ApiInit = {}): Promise<T> {
  const { body, retries, headers, method = "GET", ...rest } = init;
  const maxRetries = method === "GET" ? (retries ?? 2) : 0; // never auto-retry non-idempotent calls
  let attempt = 0;

  for (;;) {
    try {
      const res = await fetch(new URL(path, BASE_URL), {
        ...rest,
        method,
        headers: { accept: "application/json", ...(body ? { "content-type": "application/json" } : {}), ...headers },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (res.ok) return (res.status === 204 ? undefined : await res.json()) as T;
      if (attempt < maxRetries && RETRY_STATUSES.has(res.status)) throw new ApiError(res.status, "retryable");
      throw new ApiError(res.status, `API ${method} ${path} failed with ${res.status}`);
    } catch (err) {
      const retryable = err instanceof ApiError ? RETRY_STATUSES.has(err.status) : isNetworkError(err);
      if (!retryable || attempt >= maxRetries) throw err;
      attempt += 1;
      await new Promise((r) => setTimeout(r, 150 * 2 ** attempt)); // 300ms, 600ms
    }
  }
}

function isNetworkError(err: unknown): boolean {
  return err instanceof Error && (err.name === "TimeoutError" || err.name === "TypeError");
}
