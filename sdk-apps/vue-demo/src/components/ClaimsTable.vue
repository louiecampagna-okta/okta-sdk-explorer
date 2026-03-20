<template>
  <div class="table">
    <div class="row" v-for="(v, k, i) in claims" :key="k" :class="{ even: i % 2 === 1 }">
      <span class="key">{{ k }}</span>
      <span class="val">{{ String(v) }}</span>
    </div>
  </div>
</template>
<script setup lang="ts">
defineProps<{ claims: Record<string, unknown> }>()
</script>
<style scoped>
.table { border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; font-size: 12px; }
.row   { display: flex; gap: 12px; padding: 8px 12px; background: #fff; border-top: 1px solid #e2e8f0; }
.row:first-child { border-top: none; }
.even  { background: #f8fafc; }
.key   { color: #94a3b8; font-family: monospace; min-width: 80px; flex-shrink: 0; }
.val   { color: #334155; font-family: monospace; word-break: break-all; }
</style>
