import { describe, expect, it } from "vitest";

import { describeError, inLayer, LayerError, tagError } from "./layer-error";

describe("LayerError", () => {
  it("tags an untagged error with the layer it came from", async () => {
    const run = inLayer("data", "attempt-store.save", async () => {
      throw new Error("Timed out talking to Firestore.");
    });
    await expect(run).rejects.toBeInstanceOf(LayerError);
    await run.catch((e) => expect(describeError(e)).toBe("[data] attempt-store.save: Timed out talking to Firestore."));
  });

  it("keeps the innermost layer and adds each caller to the trail", async () => {
    const inner = () =>
      inLayer("data", "attempt-store.save", async () => {
        throw new Error("permission-denied");
      });
    const outer = inLayer("service", "attempts.saveGraded", inner);
    await outer.catch((e: LayerError) => {
      expect(e.layer).toBe("data");
      expect(e.describe()).toBe("[data] attempt-store.save ← attempts.saveGraded: permission-denied");
    });
  });

  it("describes errors that were never tagged", () => {
    expect(describeError(new Error("boom"))).toBe("[unknown layer] boom");
    expect(tagError("ui", "results", "oops").describe()).toBe("[ui] results: oops");
  });

  it("passes results through untouched", async () => {
    await expect(inLayer("service", "x", async () => 42)).resolves.toBe(42);
  });
});
