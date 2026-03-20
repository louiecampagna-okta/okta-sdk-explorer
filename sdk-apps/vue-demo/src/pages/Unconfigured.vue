<template>
  <Shell>
    <Card>
      <SDKBadge label="@okta/okta-vue" version="v3" color="#42b983" />
      <div class="content">
        <div class="dot" />
        <p class="title">Not configured yet</p>
        <p class="sub">Enter your Okta credentials in the portal to activate this demo.</p>
      </div>
    </Card>
  </Shell>
</template>

<script setup lang="ts">
import Shell from '../components/Shell.vue'
import Card from '../components/Card.vue'
import SDKBadge from '../components/SDKBadge.vue'
</script>

<style scoped>
.content { text-align: center; padding: 20px 0 8px; }
.dot  { width: 12px; height: 12px; border-radius: 50%; background: #f59e0b; margin: 0 auto 16px; box-shadow: 0 0 0 4px #f59e0b33; }
.title { font-weight: 600; color: #1e293b; margin-bottom: 8px; }
.sub  { color: #64748b; font-size: 13px; line-height: 1.5; }
</style>
