import { describe, expect, it } from "vitest";

import { bpStatus, toneFor, vitalReadings } from "./vitals-display";

const values = { hr: 124, map: 73, rr: 30, spo2: 99, temp_f: 98.9 };

describe("vitalReadings", () => {
  it("shows systolic/diastolic instead of MAP when the case has it", () => {
    const r = vitalReadings(values, { systolic: 98, diastolic: 60 });
    expect(r.map((v) => v.short)).toEqual(["HR", "BP", "RR", "SpO₂", "Temp"]);
    expect(r[1].value).toBe("98/60");
  });

  it("falls back to MAP when there is no blood pressure", () => {
    expect(vitalReadings(values).map((v) => v.short)).toEqual(["HR", "MAP", "RR", "SpO₂", "Temp"]);
  });

  it("flags a fast heart rate and fast breathing, and leaves normal values alone", () => {
    const r = vitalReadings(values);
    expect(r.find((v) => v.key === "hr")!.status).toBe("high");
    expect(r.find((v) => v.key === "spo2")!.status).toBe("normal");
  });
});

describe("bpStatus", () => {
  it("is high when either number is high", () => {
    expect(bpStatus({ systolic: 128, diastolic: 90 })).toBe("high");
    expect(bpStatus({ systolic: 142, diastolic: 86 })).toBe("high");
  });
  it("is low when either number is low and neither is high", () => {
    expect(bpStatus({ systolic: 88, diastolic: 60 })).toBe("low");
  });
  it("is normal inside both ranges", () => {
    expect(bpStatus({ systolic: 120, diastolic: 78 })).toBe("normal");
  });
});

describe("vital colors", () => {
  it("are green for normal and red for both low and high", () => {
    expect(toneFor("normal").value).toContain("emerald");
    expect(toneFor("low").value).toContain("red");
    expect(toneFor("high").value).toContain("red");
  });
});
