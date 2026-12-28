// The live check of the AI patient: npm run check:patient. See src/services/patient.live.ts.
import { fileURLToPath } from "node:url";

import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: { include: ["src/**/*.live.ts"], testTimeout: 20_000, env: loadEnv("development", import.meta.dirname, "GROQ_") },
});
