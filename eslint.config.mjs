import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: [
      "src/app/(protected)/dashboard/**/page.tsx",
      "src/components/dashboard/**/*PageClient.tsx",
    ],
    rules: {
      // Dashboard is a large legacy surface; many effects reset derived UI state from URL/tabs.
      "react-hooks/set-state-in-effect": "off",
    },
  },
  {
    // Only where the React plugin is loaded: without this, ESLint stops with an error at the plain Node files in desktop/.
    files: ["**/*.{js,jsx,mjs,ts,tsx,mts,cts}"],
    rules: {
      // The app loads data in effects and sets a loading flag first ("load on mount"). The React Compiler lint flags
      // every such effect (~80 across the app). They are not runtime bugs, and rewriting each into a query or an event
      // handler is its own behaviour-changing refactor, so it stays visible as a warning instead of failing lint.
      // New code should not add more: prefer TanStack Query for loading and derive state instead of copying it.
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  {
    // The desktop app is a CommonJS package that Electron loads itself, so `require` is how files import there.
    files: ["**/*.cjs", "desktop/src/**/*.js"],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // A second build folder (NEXT_BUILD_DIR) for checking a build beside a running dev server.
    ".next-preview/**",
    // Generated from the backend's docs; the bundled scripts are not ours to fix.
    "public/documentation/**",
  ]),
]);

export default eslintConfig;
