<template>
  <Shell>
    <Card v-if="user">
      <SDKBadge label="@okta/okta-vue" version="v5" color="#42b983" />
      <Avatar :name="String(user.name ?? user.email ?? '?')" color="#42b983" />
      <h2>{{ user.name }}</h2>
      <p class="email">{{ user.email }}</p>
      <ClaimsTable :claims="filteredClaims" />
      <button class="danger" @click="logout">Sign out</button>
    </Card>
    <Card v-else>
      <p style="text-align:center; color: #64748b; padding: 16px 0;">Loading…</p>
    </Card>
  </Shell>
</template>

<script setup lang="ts">
import { computed, inject, type ShallowRef } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@okta/okta-vue'
import type { AuthState } from '@okta/okta-auth-js'
import Shell from '../components/Shell.vue'
import Card from '../components/Card.vue'
import SDKBadge from '../components/SDKBadge.vue'
import Avatar from '../components/Avatar.vue'
import ClaimsTable from '../components/ClaimsTable.vue'

const oktaAuth = useAuth()
const router   = useRouter()

// In @okta/okta-vue v5, auth state is provided as an injected ref
const authStateRef = inject<ShallowRef<AuthState | null>>('okta.authState')

const skip = new Set(['at_hash', 'nonce', 'ver', 'jti', 'idp'])

const user = computed(() => {
  const claims = authStateRef?.value?.idToken?.claims
  return claims as Record<string, unknown> | undefined
})

const filteredClaims = computed(() =>
  Object.fromEntries(Object.entries(user.value ?? {}).filter(([k]) => !skip.has(k)))
)

async function logout() {
  await oktaAuth.signOut()
  router.replace('/')
}
</script>

<style scoped>
h2    { font-size: 18px; font-weight: 700; color: #1e293b; margin: 12px 0 4px; text-align: center; }
.email { color: #64748b; font-size: 14px; margin-bottom: 20px; text-align: center; }
.danger {
  width: 100%; padding: 10px 20px; border-radius: 8px; border: none;
  background: #ef4444; color: #fff; font-weight: 600; font-size: 14px; cursor: pointer; margin-top: 20px;
}
.danger:hover { background: #dc2626; }
</style>
