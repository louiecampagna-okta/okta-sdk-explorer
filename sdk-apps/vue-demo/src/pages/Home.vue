<template>
  <Shell>
    <Card>
      <SDKBadge label="@okta/okta-vue" version="v5" color="#42b983" />
      <h1>Vue SDK Demo</h1>
      <p>
        Uses the <code>OktaVue</code> plugin, <code>navigationGuard</code>,
        and the <code>okta.authState</code> inject for the full PKCE flow.
      </p>
      <button @click="login">Sign in with Okta</button>
    </Card>
  </Shell>
</template>

<script setup lang="ts">
import { inject, watch, type ShallowRef } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@okta/okta-vue'
import type { AuthState } from '@okta/okta-auth-js'
import Shell from '../components/Shell.vue'
import Card from '../components/Card.vue'
import SDKBadge from '../components/SDKBadge.vue'

const oktaAuth  = useAuth()
const router    = useRouter()
const authState = inject<ShallowRef<AuthState | null>>('okta.authState')

// Redirect to profile if already authenticated
watch(
  () => authState?.value,
  (state) => {
    if (state?.isAuthenticated) router.replace('/profile')
  },
  { immediate: true },
)

function login() {
  oktaAuth.signInWithRedirect({ originalUri: '/profile' })
}
</script>

<style scoped>
h1 { font-size: 22px; font-weight: 700; color: #1e293b; margin: 16px 0 8px; }
p  { color: #64748b; font-size: 14px; line-height: 1.6; margin-bottom: 24px; }
code { background: #f1f5f9; padding: 1px 4px; border-radius: 3px; font-size: 12px; }
button {
  width: 100%; padding: 10px 20px; border-radius: 8px; border: none;
  background: #42b983; color: #fff; font-weight: 600; font-size: 14px; cursor: pointer;
}
button:hover { background: #35a572; }
</style>
