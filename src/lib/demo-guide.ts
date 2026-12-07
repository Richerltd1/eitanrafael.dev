/**
 * The guide in a case study's demo frame and the demo inside it talk over
 * postMessage. Both are pages of this site, so every message is sent to, and
 * only accepted from, this same origin.
 */

export type GuideStep = {
  /** Shared with the demo, which knows how to perform it. */
  id: string;
  title: string;
  detail: string;
};

export type DemoMessage =
  /** demo → frame: listening, steps can be sent now */
  | { type: "demo:ready" }
  /** frame → demo: perform this step for the visitor */
  | { type: "demo:run"; step: string }
  /** demo → frame: the visitor has seen this step, by either route */
  | { type: "demo:done"; step: string };

export function isDemoMessage(data: unknown): data is DemoMessage {
  if (typeof data !== "object" || data === null) return false;
  const { type, step } = data as { type?: unknown; step?: unknown };
  if (type === "demo:ready") return true;
  return (
    (type === "demo:run" || type === "demo:done") && typeof step === "string"
  );
}
