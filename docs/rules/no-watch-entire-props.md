# no-watch-entire-props

Disallow passing the entire `props` object as the first argument to `watch` or `watchEffect`.

In Vue 3, the `props` object returned by `defineProps()` (or received in `setup`) is a reactive proxy. Passing the whole object as the first argument to `watch` forces Vue to perform deep traversal of every property on every change, which is inefficient and often unintentional.

Instead, watch a specific property via a getter: `watch(() => props.id, ...)`.

## Rule Details

This rule reports when the first argument to `watch` or `watchEffect` resolves to the entire props object:

- the identifier `props`,
- a variable assigned from `defineProps()` (for example, `const p = defineProps(); watch(p, ...)`),
- a getter that returns the whole props object (for example, `watch(() => props, ...)` or `watch(() => { return props }, ...)`).

The rule does **not** report when:

- the getter returns a specific property (`watch(() => props.id, ...)`),
- `props` is only used inside a `watchEffect` callback (`watchEffect(() => { console.log(props.id) })`),
- the watched value is a `ref` or another non-props expression.

> This rule is intentionally **report-only** (no autofix or suggestion). Wrapping `props` in a getter such as `() => props` would silence the linter without fixing the underlying issue, so the rule asks you to choose the specific property yourself.

### Why this matters

Watching the entire `props` object:

- triggers deep reactivity tracking across all props, even those you do not use in the callback,
- makes dependencies implicit and harder to reason about,
- can cause unnecessary re-runs when unrelated props change.

Using a getter with a specific property makes the dependency explicit and aligns with Vue 3 best practices.

## Examples

### Incorrect

```vue
<script setup lang="ts">
import { watch, watchEffect } from 'vue'

const props = defineProps<{ id: string; label: string }>()

watch(props, (newProps) => {
  console.log(newProps.id)
})

// Wrapping props in a getter does not help: it still watches the whole object
watch(() => props, () => {})
watch(() => {
  return props
}, () => {})

const p = defineProps<{ id: string }>()
watch(p, () => {})

watchEffect(props)
</script>
```

```vue
<script lang="ts">
import { watch } from 'vue'

export default {
  setup(props: { id: string }) {
    watch(props, () => {})
  },
}
</script>
```

### Correct

```vue
<script setup lang="ts">
import { ref, watch, watchEffect } from 'vue'

const props = defineProps<{ id: string; label: string }>()

watch(() => props.id, (newId) => {
  console.log(newId)
})

watchEffect(() => {
  console.log(props.id)
})

const count = ref(0)
watch(count, () => {})
</script>
```

## When Not To Use It

You may disable this rule if you intentionally need to react to any change across all props and accept the performance cost of deep watching. In most cases, prefer explicit getters per property.

## Options

This rule has no options.

## Version

This rule was introduced in `eslint-plugin-vue-arch` v0.1.0.
