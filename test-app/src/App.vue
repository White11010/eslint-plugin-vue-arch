<script setup lang="ts">
import { watch } from "vue";

import HelloWorld from "./components/HelloWorld.vue";

const props = defineProps<{ msg?: string }>();

watch(
  () => props.msg,
  (newProps) => {
    console.log(newProps);
  },
);
</script>

<template>
  <HelloWorld />
</template>
