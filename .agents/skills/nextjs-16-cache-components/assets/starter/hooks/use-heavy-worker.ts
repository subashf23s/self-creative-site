"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { WorkerRequest, WorkerResponse } from "@/lib/workers/heavy.worker";

/**
 * Wraps a Web Worker. The `new Worker(new URL(...))` form is what the bundler recognises, so the
 * worker file is compiled and emitted as its own chunk. The worker is created in an effect (never
 * during render, since workers do not exist on the server) and terminated on unmount.
 */
export function useHeavyWorker() {
  const workerRef = useRef<Worker | null>(null);
  const latestId = useRef(0);
  const [result, setResult] = useState<number[] | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const worker = new Worker(new URL("../lib/workers/heavy.worker.ts", import.meta.url));
    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      if (event.data.id !== latestId.current) return; // ignore stale replies
      setResult(event.data.sorted);
      setPending(false);
    };
    workerRef.current = worker;
    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  const run = useCallback((items: number[]) => {
    if (!workerRef.current) return;
    latestId.current += 1;
    setPending(true);
    const request: WorkerRequest = { id: latestId.current, items };
    workerRef.current.postMessage(request);
  }, []);

  return { run, result, pending };
}
