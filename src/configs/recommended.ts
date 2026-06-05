import type { TSESLint } from "@typescript-eslint/utils";

export const recommendedRules: TSESLint.FlatConfig.Rules = {
  "vue-arch/no-watch-entire-props": "error",
};

export function createRecommendedConfig(
  plugin: TSESLint.FlatConfig.Plugin,
): TSESLint.FlatConfig.Config {
  return {
    name: "vue-arch/recommended",
    plugins: {
      "vue-arch": plugin,
    },
    rules: recommendedRules,
  };
}
