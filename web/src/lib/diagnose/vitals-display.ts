// How each vital is labelled and what counts as normal (adult reference
// ranges, the same ones the Manage-mode POC uses). Pure data + helpers.

import { classifyVital, type VitalStatus } from "../vitals";

import type { VitalKey } from "./case-types";

export type VitalDisplay = { key: VitalKey; label: string; short: string; unit: string; normal: [number, number] };

export const VITAL_DISPLAY: VitalDisplay[] = [
  { key: "hr", label: "Heart rate", short: "HR", unit: "bpm", normal: [60, 100] },
  { key: "map", label: "Mean arterial pressure", short: "MAP", unit: "mmHg", normal: [65, 110] },
  { key: "rr", label: "Respiratory rate", short: "RR", unit: "/min", normal: [12, 20] },
  { key: "spo2", label: "Oxygen saturation", short: "SpO₂", unit: "%", normal: [94, 100] },
  { key: "temp_f", label: "Temperature", short: "Temp", unit: "°F", normal: [97, 100.4] },
];

/** Value as shown on screen: temperature keeps one decimal, the rest are whole numbers. */
export function formatVital(key: VitalKey, value: number): string {
  return key === "temp_f" ? value.toFixed(1) : String(Math.round(value));
}

export function vitalStatus(display: VitalDisplay, value: number): VitalStatus {
  return classifyVital(value, display.normal[0], display.normal[1]);
}

/** Blood pressure is shown as systolic/diastolic, flagged on either number. */
export const BP_NORMAL = { systolic: [90, 139] as [number, number], diastolic: [60, 89] as [number, number] };

export function bpStatus(bp: { systolic: number; diastolic: number }): VitalStatus {
  const s = classifyVital(bp.systolic, BP_NORMAL.systolic[0], BP_NORMAL.systolic[1]);
  const d = classifyVital(bp.diastolic, BP_NORMAL.diastolic[0], BP_NORMAL.diastolic[1]);
  if (s === "high" || d === "high") return "high";
  if (s === "low" || d === "low") return "low";
  return "normal";
}

/** One vital as the screen shows it, already formatted and judged normal or not. */
export type VitalReading = {
  key: VitalKey | "bp";
  label: string;
  short: string;
  unit: string;
  value: string;
  status: VitalStatus;
  normal: string;
};

/**
 * The vitals to show for a case, in bedside order: HR, BP (or MAP when the
 * case only has MAP, like the MIMIC extract), RR, SpO₂, temperature.
 */
export function vitalReadings(values: Record<VitalKey, number>, bp?: { systolic: number; diastolic: number }): VitalReading[] {
  const reading = (key: VitalKey): VitalReading => {
    const d = VITAL_DISPLAY.find((v) => v.key === key)!;
    return {
      key,
      label: d.label,
      short: d.short,
      unit: d.unit,
      value: formatVital(key, values[key]),
      status: vitalStatus(d, values[key]),
      normal: `${d.normal[0]}–${d.normal[1]}`,
    };
  };
  const pressure: VitalReading = bp
    ? {
        key: "bp",
        label: "Blood pressure",
        short: "BP",
        unit: "mmHg",
        value: `${bp.systolic}/${bp.diastolic}`,
        status: bpStatus(bp),
        normal: `${BP_NORMAL.systolic[0]}–${BP_NORMAL.systolic[1]}/${BP_NORMAL.diastolic[0]}–${BP_NORMAL.diastolic[1]}`,
      }
    : reading("map");
  return [reading("hr"), pressure, reading("rr"), reading("spo2"), reading("temp_f")];
}

/** Tailwind classes for a vital: green when normal, red when not. Nothing in between. */
export const VITAL_TONE: Record<"normal" | "abnormal", { box: string; value: string; flag: string }> = {
  normal: { box: "border-emerald-200 bg-emerald-50", value: "text-emerald-800", flag: "text-emerald-700" },
  abnormal: { box: "border-red-200 bg-red-50", value: "text-red-700", flag: "text-red-700" },
};

export function toneFor(status: VitalStatus) {
  return VITAL_TONE[status === "normal" ? "normal" : "abnormal"];
}
