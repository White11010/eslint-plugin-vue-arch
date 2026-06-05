import type { TSESLint } from "@typescript-eslint/utils";

import { createRecommendedConfig } from "./configs/index.js";
import rules from "./rules/index.js";

export const meta = {
  name: "eslint-plugin-vue-arch",
  version: "0.1.0",
} as const;

const plugin: TSESLint.FlatConfig.Plugin = {
  meta,
  rules,
};

const recommended = createRecommendedConfig(plugin);

export const configs = {
  recommended,
} as const;

plugin.configs = configs;

export default plugin;
export { rules, recommended, createRecommendedConfig };
