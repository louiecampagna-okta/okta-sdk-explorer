<template>
  <span class="badge" :style="{ color, background: color+'18', borderColor: color+'44' }">
    {{ label }} <span class="ver">{{ version }}</span>
  </span>
</template>
<script setup lang="ts">
defineProps<{ label: string; version: string; color: string }>()
</script>
<style scoped>
.badge { display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 999px; border: 1px solid; font-size: 11px; font-weight: 600; font-family: monospace; }
.ver   { opacity: .7; }
</style>
