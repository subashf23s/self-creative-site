/// <reference lib="webworker" />

/**
 * Runs off the main thread. Put CPU-heavy work here (parsing, sorting or filtering large lists,
 * markdown, crypto, image maths) so input handling stays responsive and INP stays low.
 * Messages are structured-cloned; avoid sending huge objects back and forth.
 */
export type WorkerRequest = { id: number; items: number[] };
export type WorkerResponse = { id: number; sorted: number[] };

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const { id, items } = event.data;
  const sorted = [...items].sort((a, b) => a - b); // stand-in for real heavy work
  const response: WorkerResponse = { id, sorted };
  self.postMessage(response);
};

export {};
