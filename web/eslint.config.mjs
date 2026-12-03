import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Layer rules (see ARCHITECTURE.md). Each layer may only import the layers
// below it:   ui / app  ->  services  ->  domain  <-  data   (shared: anyone)
// Breaking a rule fails `npm run lint`, and CI's "Layer boundaries" check.
const RULE = "no-restricted-imports";
const LAYER = (name, why) => ({ group: [`@/${name}`, `@/${name}/**`], message: `Layer rule: ${why} See ARCHITECTURE.md.` });
const FIREBASE = {
  group: ["firebase", "firebase/**"],
  message: "Layer rule: only the data layer (src/data-access) talks to Firebase. Call a service instead. See ARCHITECTURE.md.",
};
const FRAMEWORK = (layer) => ({
  group: ["react", "react-dom", "react/**", "next", "next/**"],
  message: `Layer rule: the ${layer} layer is plain TypeScript, no React or Next.js. See ARCHITECTURE.md.`,
});

const layerRules = [
  {
    name: "layers/domain",
    files: ["src/domain/**"],
    rules: {
      [RULE]: ["error", {
        patterns: [
          LAYER("data-access", "the domain (business) layer can't read data directly; take it as a parameter."),
          LAYER("services", "the domain layer can't call services; services call the domain."),
          LAYER("ui", "the domain layer can't import UI code."),
          LAYER("app", "the domain layer can't import pages."),
          FIREBASE,
          FRAMEWORK("domain"),
        ],
      }],
    },
  },
  {
    name: "layers/data",
    files: ["src/data-access/**"],
    rules: {
      [RULE]: ["error", {
        patterns: [
          LAYER("services", "the data layer can't call services; services call the data layer."),
          LAYER("ui", "the data layer can't import UI code."),
          LAYER("app", "the data layer can't import pages."),
          FRAMEWORK("data"),
        ],
      }],
    },
  },
  {
    name: "layers/services",
    files: ["src/services/**"],
    rules: {
      [RULE]: ["error", {
        patterns: [
          LAYER("ui", "services can't import UI code; the UI calls services."),
          LAYER("app", "services can't import pages."),
          FIREBASE,
          FRAMEWORK("service"),
        ],
      }],
    },
  },
  {
    name: "layers/shared",
    files: ["src/shared/**"],
    rules: {
      [RULE]: ["error", {
        patterns: [
          LAYER("data-access", "shared code can't depend on any layer."),
          LAYER("domain", "shared code can't depend on any layer."),
          LAYER("services", "shared code can't depend on any layer."),
          LAYER("ui", "shared code can't depend on any layer."),
          LAYER("app", "shared code can't depend on any layer."),
        ],
      }],
    },
  },
  {
    name: "layers/ui",
    files: ["src/ui/**", "src/app/**"],
    rules: {
      [RULE]: ["error", {
        patterns: [LAYER("data-access", "pages and components get data through a service (src/services), never directly."), FIREBASE],
      }],
    },
  },
  {
    // Tests may reach across layers to build fixtures (e.g. a domain test grading a real case).
    name: "layers/tests-exempt",
    files: ["src/**/*.test.ts", "src/**/*.test.tsx", "e2e/**"],
    rules: { [RULE]: "off" },
  },
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...layerRules,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "playwright-report/**",
    "test-results/**",
  ]),
]);

export default eslintConfig;
