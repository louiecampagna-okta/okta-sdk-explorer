<template>
  <div class="avatar" :style="{ background: color }">{{ name.charAt(0).toUpperCase() }}</div>
</template>
<script setup lang="ts">
defineProps<{ name: string; color: string }>()
</script>
<style scoped>
.avatar { width: 56px; height: 56px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #fff; font-size: 22px; font-weight: 700; margin: 16px auto 0; }
</style>
