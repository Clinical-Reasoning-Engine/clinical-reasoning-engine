// Errors that remember which layer they came from, so a failure reads like
// "[data] attempt-store.save: Timed out talking to Firestore" instead of a bare
// stack trace. See ARCHITECTURE.md for the layers.
//
// Rule of thumb: the innermost layer wins. If the data layer throws, the
// service that called it keeps the "data" tag and adds its own step to the
// trail, so the log shows where it started and how it got to you.

export type Layer = "ui" | "service" | "domain" | "data";

export class LayerError extends Error {
  readonly layer: Layer;
  /** Where it happened, innermost first, e.g. ["attempt-store.save", "attempts.saveGraded"]. */
  readonly trail: string[];

  constructor(layer: Layer, where: string, cause: unknown) {
    super(messageOf(cause), { cause });
    this.name = "LayerError";
    this.layer = layer;
    this.trail = [where];
  }

  /** One line for logs and bug reports. */
  describe(): string {
    return `[${this.layer}] ${this.trail.join(" ← ")}: ${this.message}`;
  }
}

function messageOf(cause: unknown): string {
  if (cause instanceof Error) return cause.message;
  return typeof cause === "string" ? cause : "Unknown error";
}

/** Tag an error with a layer, or add a step to the trail if it is already tagged. */
export function tagError(layer: Layer, where: string, error: unknown): LayerError {
  if (error instanceof LayerError) {
    error.trail.push(where);
    return error;
  }
  return new LayerError(layer, where, error);
}

/** Run fn; if it throws, rethrow the error tagged with this layer and step. */
export async function inLayer<T>(layer: Layer, where: string, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    throw tagError(layer, where, error);
  }
}

/** A readable line for any error, tagged or not. */
export function describeError(error: unknown): string {
  return error instanceof LayerError ? error.describe() : `[unknown layer] ${messageOf(error)}`;
}
