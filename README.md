# eslint-plugin-vue-arch

ESLint plugin with architectural rules for **Vue 3** and **TypeScript** projects. Rules encourage explicit dependencies, predictable reactivity, and patterns that scale as the codebase grows.

## Installation

```bash
npm i -D eslint-plugin-vue-arch
```

You also need ESLint and parsers for Vue SFC + TypeScript:

```bash
npm i -D eslint vue-eslint-parser @typescript-eslint/parser
```

## Usage

Use with [ESLint flat config](https://eslint.org/docs/latest/use/configure/configuration-files) (`eslint.config.js`):

```js
// eslint.config.js
import vueArch from "eslint-plugin-vue-arch";
import vueParser from "vue-eslint-parser";
import tsParser from "@typescript-eslint/parser";

export default [
  {
    files: ["**/*.vue"],
    languageOptions: {
      parser: vueParser,
      parserOptions: {
        parser: tsParser,
        ecmaVersion: "latest",
        sourceType: "module",
      },
    },
  },
  vueArch.configs.recommended,
];
```

### Manual configuration

```js
import vueArch from "eslint-plugin-vue-arch";

export default [
  {
    plugins: {
      "vue-arch": vueArch,
    },
    rules: {
      "vue-arch/no-watch-entire-props": "error",
    },
  },
];
```

## Rules

<!-- markdownlint-disable MD013 -->

| Rule | Description | Recommended |
| ---- | ----------- | ----------- |
| [no-watch-entire-props](https://github.com/White11010/eslint-plugin-vue-arch/blob/main/docs/rules/no-watch-entire-props.md) | Disallow passing the entire `props` object to `watch` / `watchEffect` | error |

<!-- markdownlint-enable MD013 -->

## Presets

| Config | Description |
| ------ | ----------- |
| `recommended` | Enables recommended rules at `"error"` severity |

Import preset:

```js
import vueArch from "eslint-plugin-vue-arch";

export default [vueArch.configs.recommended];
```

## Development

```bash
npm install
npm test
npm run build
```

## License

MIT
