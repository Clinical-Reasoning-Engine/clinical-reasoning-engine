import { describe, expect, it } from "vitest";

import { toneFor } from "./vitals-tone";

describe("vital colors", () => {
  it("are green for normal and red for both low and high", () => {
    expect(toneFor("normal").value).toContain("emerald");
    expect(toneFor("low").value).toContain("red");
    expect(toneFor("high").value).toContain("red");
  });
});
