// Unit tests, grouped by layer so a failure says where it came from:
//   npx vitest run --project domain    business rules (grading, history matching, vitals)
//   npx vitest run --project data      case data and data access
//   npx vitest run --project services  use cases the pages call
// CI runs each project as its own check (see .github/workflows/ci.yml).
import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

const src = fileURLToPath(new URL("./src", import.meta.url));
const shared = { resolve: { alias: { "@": src } } };

export default defineConfig({
  ...shared,
  test: {
    projects: [
      { ...shared, test: { name: "domain", include: ["src/domain/**/*.test.ts"] } },
      { ...shared, test: { name: "data", include: ["src/data-access/**/*.test.ts"] } },
      { ...shared, test: { name: "services", include: ["src/services/**/*.test.ts", "src/shared/**/*.test.ts"] } },
      { ...shared, test: { name: "ui", include: ["src/ui/**/*.test.ts"] } },
    ],
  },
});
