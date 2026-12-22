import { createRequire } from "node:module";
import { defineConfig } from "vitest/config";

const mobile = createRequire(new URL("../apps/mobile/package.json", import.meta.url));

export default defineConfig({
  // Resolve the mock and the store import to the same mobile dependency.
  resolve: {
    alias: {
      "@react-native-async-storage/async-storage": mobile.resolve(
        "@react-native-async-storage/async-storage",
      ),
    },
  },
  test: { include: ["*.test.ts"], environment: "node" },
});
