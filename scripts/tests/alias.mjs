// Lets the unit tests load app files that import with "@/": Node doesn't read the paths in tsconfig.json.
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";

const SRC = new URL("../../src/", import.meta.url);

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (!specifier.startsWith("@/")) return nextResolve(specifier, context);
    const base = new URL(specifier.slice(2), SRC).href;
    const found = [base, `${base}.ts`, `${base}/index.ts`].find((one) => /\.\w+$/.test(one) && existsSync(new URL(one)));
    return nextResolve(found ?? specifier, context);
  },
});
