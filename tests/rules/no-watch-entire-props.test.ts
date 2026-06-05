import { RuleTester } from "@typescript-eslint/rule-tester";
import tsParser from "@typescript-eslint/parser";
import { afterAll, describe, it } from "vitest";
import vueParser from "vue-eslint-parser";

import rule from "../../src/rules/no-watch-entire-props.js";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;
RuleTester.afterAll = afterAll;

const ruleTester = new RuleTester({
  languageOptions: {
    parser: vueParser,
    parserOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      parser: tsParser,
    },
  },
});

ruleTester.run("no-watch-entire-props", rule, {
  valid: [
    {
      name: "watch with getter for a specific prop",
      filename: "ValidWatchGetter.vue",
      code: `
        <script setup lang="ts">
        import { watch } from 'vue'

        const props = defineProps<{ id: string }>()

        watch(() => props.id, (newVal) => {
          console.log(newVal)
        })
        </script>
      `,
    },
    {
      name: "watchEffect with props usage inside callback",
      filename: "ValidWatchEffect.vue",
      code: `
        <script setup lang="ts">
        import { watchEffect } from 'vue'

        const props = defineProps<{ id: string }>()

        watchEffect(() => {
          console.log(props.id)
        })
        </script>
      `,
    },
    {
      name: "watchEffect calling helper with props",
      filename: "ValidWatchEffectWithPropsUsage.vue",
      code: `
        <script setup lang="ts">
        import { watchEffect } from 'vue'

        const props = defineProps<{ id: string }>()

        watchEffect(() => {
          doSomething(props)
        })

        function doSomething(value: typeof props) {
          console.log(value.id)
        }
        </script>
      `,
    },
    {
      name: "watch on a ref instead of props",
      filename: "ValidWatchRef.vue",
      code: `
        <script setup lang="ts">
        import { ref, watch } from 'vue'

        const someRef = ref(0)

        watch(someRef, () => {})
        </script>
      `,
    },
    {
      name: "member expression watch call with getter",
      filename: "ValidWatchMemberExpression.vue",
      code: `
        <script setup lang="ts">
        import * as vue from 'vue'

        const props = defineProps<{ id: string }>()

        vue.watch(() => props.id, () => {})
        </script>
      `,
    },
    {
      name: "watch with typed props getter",
      filename: "ValidWatchPropsAssertion.vue",
      code: `
        <script setup lang="ts">
        import { watch } from 'vue'

        type Props = { id: string }
        const props = defineProps<Props>()

        watch(() => props.id, () => {})
        </script>
      `,
    },
  ],
  invalid: [
    {
      name: "watch with entire props object",
      filename: "InvalidWatchProps.vue",
      code: `
        <script setup lang="ts">
        import { watch } from 'vue'

        const props = defineProps<{ id: string }>()

        watch(props, (newProps) => {
          console.log(newProps.id)
        })
        </script>
      `,
      errors: [{ messageId: "noEntireProps" }],
    },
    {
      name: "watch with defineProps alias",
      filename: "InvalidWatchDefinePropsAlias.vue",
      code: `
        <script setup lang="ts">
        import { watch } from 'vue'

        const p = defineProps<{ id: string }>()

        watch(p, () => {})
        </script>
      `,
      errors: [{ messageId: "noEntireProps" }],
    },
    {
      name: "watch with type assertion on props",
      filename: "InvalidWatchPropsAssertion.vue",
      code: `
        <script setup lang="ts">
        import { watch } from 'vue'

        type Props = { id: string }
        const props = defineProps<Props>()

        watch(props as Props, () => {})
        </script>
      `,
      errors: [{ messageId: "noEntireProps" }],
    },
    {
      name: "watchEffect with props as first argument",
      filename: "InvalidWatchEffectProps.vue",
      code: `
        <script setup lang="ts">
        import { watchEffect } from 'vue'

        const props = defineProps<{ id: string }>()

        watchEffect(props)
        </script>
      `,
      errors: [{ messageId: "noEntireProps" }],
    },
    {
      name: "options API setup props watched directly",
      filename: "InvalidSetupProps.vue",
      code: `
        <script lang="ts">
        import { watch } from 'vue'

        export default {
          setup(props: { id: string }) {
            watch(props, () => {})
          },
        }
        </script>
      `,
      errors: [{ messageId: "noEntireProps" }],
    },
    {
      name: "watch with arrow getter returning the entire props",
      filename: "InvalidWatchGetterProps.vue",
      code: `
        <script setup lang="ts">
        import { watch } from 'vue'

        const props = defineProps<{ id: string }>()

        watch(() => props, (newProps) => {
          console.log(newProps.id)
        })
        </script>
      `,
      errors: [{ messageId: "noEntireProps" }],
    },
    {
      name: "watch with block-body getter returning the entire props",
      filename: "InvalidWatchGetterBlockProps.vue",
      code: `
        <script setup lang="ts">
        import { watch } from 'vue'

        const props = defineProps<{ id: string }>()

        watch(() => {
          return props
        }, () => {})
        </script>
      `,
      errors: [{ messageId: "noEntireProps" }],
    },
    {
      name: "watch with getter returning defineProps alias",
      filename: "InvalidWatchGetterAlias.vue",
      code: `
        <script setup lang="ts">
        import { watch } from 'vue'

        const p = defineProps<{ id: string }>()

        watch(() => p, () => {})
        </script>
      `,
      errors: [{ messageId: "noEntireProps" }],
    },
  ],
});
