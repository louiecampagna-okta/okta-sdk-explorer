import type { SDKCodeExample, OktaConfig } from '@/types'

type Cfg = Partial<OktaConfig>

const ph = (cfg: Cfg, key: keyof OktaConfig, fallback: string) =>
  (cfg[key] as string | undefined)?.trim() || fallback

function fill(template: string, cfg: Cfg): string {
  return template
    .replace(/\{\{OKTA_DOMAIN\}\}/g, ph(cfg, 'oktaDomain', 'dev-XXXXXXX.okta.com'))
    .replace(/\{\{ISSUER\}\}/g, ph(cfg, 'issuer', 'https://dev-XXXXXXX.okta.com/oauth2/default'))
    .replace(/\{\{CLIENT_ID\}\}/g, ph(cfg, 'clientId', 'YOUR_CLIENT_ID'))
    .replace(/\{\{CLIENT_SECRET\}\}/g, ph(cfg, 'clientSecret', 'YOUR_CLIENT_SECRET'))
    .replace(/\{\{REDIRECT_URI\}\}/g, ph(cfg, 'redirectUri', 'http://localhost:3000/callback'))
    .replace(/\{\{POST_LOGOUT_URI\}\}/g, ph(cfg, 'postLogoutRedirectUri', 'http://localhost:3000'))
}

const RAW: Record<string, Omit<SDKCodeExample, 'sdkId'>> = {
  'okta-auth-js': {
    installCommand: 'npm install @okta/okta-auth-js',
    setupSteps: [
      'Install @okta/okta-auth-js',
      'Create an OktaAuth instance with your org config',
      'Call oktaAuth.signInWithRedirect() to start login',
      'Handle the callback URL and exchange the code for tokens',
      'Use oktaAuth.getUser() to fetch the user profile',
    ],
    runCommand: 'npm run dev',
    envVars: [
      { key: 'VITE_OKTA_DOMAIN', description: 'Your Okta domain', value: (c) => ph(c, 'oktaDomain', '') },
      { key: 'VITE_CLIENT_ID', description: 'OIDC app Client ID', value: (c) => ph(c, 'clientId', '') },
      { key: 'VITE_REDIRECT_URI', description: 'Callback URL', value: (c) => ph(c, 'redirectUri', '') },
    ],
    templates: [
      {
        filename: 'auth.ts',
        language: 'typescript',
        description: 'OktaAuth singleton — import this everywhere you need auth',
        code: `import { OktaAuth } from '@okta/okta-auth-js'

const oktaAuth = new OktaAuth({
  issuer: 'https://{{OKTA_DOMAIN}}/oauth2/default',
  clientId: '{{CLIENT_ID}}',
  redirectUri: '{{REDIRECT_URI}}',
  scopes: ['openid', 'profile', 'email'],
  pkce: true,
  tokenManager: {
    autoRenew: true,
    expireEarlySeconds: 120,
  },
})

export default oktaAuth`,
      },
      {
        filename: 'login.ts',
        language: 'typescript',
        description: 'Trigger login and handle the callback',
        code: `import oktaAuth from './auth'

// Start the login flow — redirects to Okta
export async function login() {
  await oktaAuth.signInWithRedirect({ originalUri: window.location.href })
}

// Call this on your /callback route
export async function handleCallback() {
  if (oktaAuth.isLoginRedirect()) {
    await oktaAuth.handleLoginRedirect()
  }
}

// Check auth state
export async function isAuthenticated(): Promise<boolean> {
  const tokens = await oktaAuth.tokenManager.getTokens()
  return !!tokens.accessToken && !tokens.accessToken.expiresAt
}

// Get current user info
export async function getUser() {
  return oktaAuth.getUser()
}

// Sign out
export async function logout() {
  await oktaAuth.signOut({
    postLogoutRedirectUri: window.location.origin,
  })
}`,
      },
      {
        filename: 'callback.html',
        language: 'html',
        description: 'Minimal HTML callback page',
        code: `<!DOCTYPE html>
<html>
<head><title>Signing in…</title></head>
<body>
<script type="module">
  import oktaAuth from './auth.js'

  if (oktaAuth.isLoginRedirect()) {
    await oktaAuth.handleLoginRedirect()
    // Redirect to the original destination
    const originalUri = await oktaAuth.getOriginalUri()
    window.location.replace(originalUri || '/')
  }
</script>
</body>
</html>`,
      },
    ],
  },

  'okta-react': {
    installCommand: 'npm install @okta/okta-auth-js @okta/okta-react react-router-dom',
    setupSteps: [
      'Install @okta/okta-auth-js and @okta/okta-react',
      'Create an OktaAuth instance',
      'Wrap your app with <Security> provider',
      'Add a /login/callback route with <LoginCallback>',
      'Use useOktaAuth() hook in any component',
    ],
    runCommand: 'npm run dev',
    envVars: [
      { key: 'VITE_OKTA_DOMAIN', description: 'Your Okta domain', value: (c) => ph(c, 'oktaDomain', '') },
      { key: 'VITE_CLIENT_ID', description: 'OIDC app Client ID', value: (c) => ph(c, 'clientId', '') },
    ],
    templates: [
      {
        filename: 'main.tsx',
        language: 'tsx',
        description: 'App entry — wrap with BrowserRouter before Security',
        code: `import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)`,
      },
      {
        filename: 'App.tsx',
        language: 'tsx',
        description: 'Root component with Security provider and routes',
        code: `import { OktaAuth, toRelativeUrl } from '@okta/okta-auth-js'
import { Security, LoginCallback, RequiredAuth } from '@okta/okta-react'
import { Route, Routes, useNavigate } from 'react-router-dom'
import Home from './pages/Home'
import Profile from './pages/Profile'

const oktaAuth = new OktaAuth({
  issuer: 'https://{{OKTA_DOMAIN}}/oauth2/default',
  clientId: '{{CLIENT_ID}}',
  redirectUri: window.location.origin + '/login/callback',
  scopes: ['openid', 'profile', 'email'],
  pkce: true,
})

export default function App() {
  const navigate = useNavigate()

  const restoreOriginalUri = (_okta: OktaAuth, originalUri: string) => {
    navigate(toRelativeUrl(originalUri || '/', window.location.origin), { replace: true })
  }

  return (
    <Security oktaAuth={oktaAuth} restoreOriginalUri={restoreOriginalUri}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login/callback" element={<LoginCallback />} />
        {/* Protected route — redirects to Okta if not authenticated */}
        <Route path="/profile" element={<RequiredAuth />}>
          <Route path="" element={<Profile />} />
        </Route>
      </Routes>
    </Security>
  )
}`,
      },
      {
        filename: 'pages/Profile.tsx',
        language: 'tsx',
        description: 'Protected page using the useOktaAuth hook',
        code: `import { useOktaAuth } from '@okta/okta-react'

export default function Profile() {
  const { authState, oktaAuth } = useOktaAuth()

  if (!authState?.isAuthenticated) return null

  const { name, email, sub } = authState.idToken?.claims ?? {}

  return (
    <div className="p-8 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-4">Profile</h1>
      <dl className="space-y-2">
        <div><dt className="text-gray-500">Name</dt><dd className="font-medium">{name}</dd></div>
        <div><dt className="text-gray-500">Email</dt><dd className="font-medium">{email}</dd></div>
        <div><dt className="text-gray-500">Subject</dt><dd className="font-mono text-sm">{sub}</dd></div>
      </dl>
      <button
        onClick={() => oktaAuth.signOut()}
        className="mt-6 px-4 py-2 bg-red-600 text-white rounded"
      >
        Sign Out
      </button>
    </div>
  )
}`,
      },
    ],
  },

  'okta-angular': {
    installCommand: 'npm install @okta/okta-auth-js @okta/okta-angular',
    setupSteps: [
      'Install @okta/okta-auth-js and @okta/okta-angular',
      'Provide OktaAuthModule and OktaAuth in app.config.ts',
      'Add an OktaCallbackComponent route',
      'Guard routes with OktaAuthGuard',
      'Inject OktaAuthStateService for reactive auth state',
    ],
    runCommand: 'ng serve',
    envVars: [],
    templates: [
      {
        filename: 'app.config.ts',
        language: 'typescript',
        description: 'Standalone app configuration (Angular 17+)',
        code: `import { ApplicationConfig } from '@angular/core'
import { provideRouter } from '@angular/router'
import { OktaAuthModule, OKTA_CONFIG } from '@okta/okta-angular'
import { OktaAuth } from '@okta/okta-auth-js'
import { routes } from './app.routes'
import { importProvidersFrom } from '@angular/core'

const oktaAuth = new OktaAuth({
  issuer: 'https://{{OKTA_DOMAIN}}/oauth2/default',
  clientId: '{{CLIENT_ID}}',
  redirectUri: window.location.origin + '/login/callback',
  scopes: ['openid', 'profile', 'email'],
  pkce: true,
})

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    importProvidersFrom(OktaAuthModule),
    { provide: OKTA_CONFIG, useValue: { oktaAuth } },
  ],
}`,
      },
      {
        filename: 'app.routes.ts',
        language: 'typescript',
        description: 'Routes with callback and guards',
        code: `import { Routes } from '@angular/router'
import { OktaCallbackComponent, OktaAuthGuard } from '@okta/okta-angular'
import { HomeComponent } from './pages/home.component'
import { ProfileComponent } from './pages/profile.component'

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login/callback', component: OktaCallbackComponent },
  {
    path: 'profile',
    component: ProfileComponent,
    canActivate: [OktaAuthGuard],
  },
]`,
      },
      {
        filename: 'pages/profile.component.ts',
        language: 'typescript',
        description: 'Component using OktaAuthStateService',
        code: `import { Component, OnInit } from '@angular/core'
import { AsyncPipe, JsonPipe } from '@angular/common'
import { OktaAuthStateService } from '@okta/okta-angular'
import { OktaAuth } from '@okta/okta-auth-js'
import { filter, map } from 'rxjs/operators'

@Component({
  standalone: true,
  imports: [AsyncPipe, JsonPipe],
  template: \`
    <div *ngIf="user$ | async as user" class="p-8">
      <h1 class="text-2xl font-bold mb-4">{{ user.name }}</h1>
      <p>{{ user.email }}</p>
      <button (click)="logout()">Sign Out</button>
    </div>
  \`,
})
export class ProfileComponent {
  user$ = this.authStateService.authState$.pipe(
    filter((s) => s.isAuthenticated ?? false),
    map((s) => s.idToken?.claims)
  )

  constructor(
    private authStateService: OktaAuthStateService,
    private oktaAuth: OktaAuth
  ) {}

  async logout() {
    await this.oktaAuth.signOut()
  }
}`,
      },
    ],
  },

  'okta-vue': {
    installCommand: 'npm install @okta/okta-auth-js @okta/okta-vue',
    setupSteps: [
      'Install @okta/okta-auth-js and @okta/okta-vue',
      'Register OktaVue plugin in main.ts',
      'Add /login/callback route with OktaVue.LoginCallback',
      'Add navigationGuard to your router',
      'Use useAuth() composable in components',
    ],
    runCommand: 'npm run dev',
    envVars: [],
    templates: [
      {
        filename: 'main.ts',
        language: 'typescript',
        description: 'App entry — register the OktaVue plugin',
        code: `import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import OktaVue, { LoginCallback, navigationGuard } from '@okta/okta-vue'
import { OktaAuth } from '@okta/okta-auth-js'
import App from './App.vue'
import Home from './pages/Home.vue'
import Profile from './pages/Profile.vue'

const oktaAuth = new OktaAuth({
  issuer: 'https://{{OKTA_DOMAIN}}/oauth2/default',
  clientId: '{{CLIENT_ID}}',
  redirectUri: window.location.origin + '/login/callback',
  scopes: ['openid', 'profile', 'email'],
  pkce: true,
})

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Home },
    { path: '/login/callback', component: LoginCallback },
    { path: '/profile', component: Profile, meta: { requiresAuth: true } },
  ],
})

router.beforeEach(navigationGuard)

const app = createApp(App)
app.use(router)
app.use(OktaVue, { oktaAuth })
app.mount('#app')`,
      },
      {
        filename: 'pages/Profile.vue',
        language: 'vue',
        description: 'Protected page with the useAuth composable',
        code: `<template>
  <div v-if="authState?.isAuthenticated" class="p-8">
    <h1 class="text-2xl font-bold">{{ user?.name }}</h1>
    <p class="text-gray-600">{{ user?.email }}</p>
    <button @click="logout" class="mt-4 px-4 py-2 bg-red-600 text-white rounded">
      Sign Out
    </button>
  </div>
</template>

<script setup lang="ts">
import { useAuth } from '@okta/okta-vue'

const { authState, signOut } = useAuth()
const user = authState.value?.idToken?.claims

async function logout() {
  await signOut()
}
</script>`,
      },
    ],
  },

  'okta-signin-widget': {
    installCommand: 'npm install @okta/okta-signin-widget',
    setupSteps: [
      'Install @okta/okta-signin-widget',
      'Import the CSS: import "@okta/okta-signin-widget/css/okta-sign-in.min.css"',
      'Create a container element for the widget',
      'Instantiate OktaSignIn with your config',
      'Call widget.showSignInToGetTokens() and handle the tokens',
    ],
    runCommand: 'npm run dev',
    envVars: [],
    templates: [
      {
        filename: 'SignIn.tsx',
        language: 'tsx',
        description: 'React component embedding the Sign-In Widget',
        code: `import { useEffect, useRef } from 'react'
import OktaSignIn from '@okta/okta-signin-widget'
import '@okta/okta-signin-widget/css/okta-sign-in.min.css'

interface Props {
  onSuccess: (tokens: object) => void
  onError: (err: Error) => void
}

export default function SignInWidget({ onSuccess, onError }: Props) {
  const widgetRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!widgetRef.current) return

    const widget = new OktaSignIn({
      baseUrl: 'https://{{OKTA_DOMAIN}}',
      clientId: '{{CLIENT_ID}}',
      redirectUri: '{{REDIRECT_URI}}',
      authParams: {
        issuer: 'https://{{OKTA_DOMAIN}}/oauth2/default',
        scopes: ['openid', 'profile', 'email'],
        pkce: true,
      },
      // Optional: use Embedded widget without redirect
      useInteractionCodeFlow: true,
    })

    widget
      .showSignInToGetTokens({ el: widgetRef.current! })
      .then(onSuccess)
      .catch(onError)

    return () => widget.remove()
  }, [onSuccess, onError])

  return <div ref={widgetRef} />
}`,
      },
      {
        filename: 'LoginPage.tsx',
        language: 'tsx',
        description: 'Page that hosts the widget and handles tokens',
        code: `import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useOktaAuth } from '@okta/okta-react'
import SignInWidget from '../components/SignInWidget'
import type { Tokens } from '@okta/okta-auth-js'

export default function LoginPage() {
  const { oktaAuth } = useOktaAuth()
  const navigate = useNavigate()

  const onSuccess = useCallback(
    (tokens: Tokens) => {
      oktaAuth.handleLoginRedirect(tokens)
      navigate('/profile')
    },
    [oktaAuth, navigate]
  )

  const onError = useCallback((err: Error) => {
    console.error('Widget error:', err)
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-sm">
        <SignInWidget onSuccess={onSuccess} onError={onError} />
      </div>
    </div>
  )
}`,
      },
    ],
  },

  'nodejs-express': {
    installCommand: 'npm install @okta/oidc-middleware express express-session',
    setupSteps: [
      'Install @okta/oidc-middleware and express-session',
      'Initialise ExpressOIDC with your Okta config',
      'Mount oidc.router to handle /login, /logout, /callback routes',
      'Use oidc.ensureAuthenticated() on protected routes',
      'Access user info via req.userContext',
    ],
    runCommand: 'node server.js',
    envVars: [
      { key: 'OKTA_DOMAIN', description: 'Your Okta domain', value: (c) => ph(c, 'oktaDomain', '') },
      { key: 'CLIENT_ID', description: 'Client ID', value: (c) => ph(c, 'clientId', '') },
      { key: 'CLIENT_SECRET', description: 'Client Secret', value: (c) => ph(c, 'clientSecret', '') },
      { key: 'SESSION_SECRET', description: 'Random session secret', value: () => '' },
    ],
    templates: [
      {
        filename: '.env',
        language: 'bash',
        description: 'Environment variables',
        code: `OKTA_DOMAIN={{OKTA_DOMAIN}}
CLIENT_ID={{CLIENT_ID}}
CLIENT_SECRET={{CLIENT_SECRET}}
SESSION_SECRET=replace_with_a_random_string
PORT=3000`,
      },
      {
        filename: 'server.js',
        language: 'javascript',
        description: 'Express server with Okta OIDC middleware',
        code: `const express = require('express')
const session = require('express-session')
require('dotenv').config()
const { ExpressOIDC } = require('@okta/oidc-middleware')

const app = express()

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: true,
    saveUninitialized: false,
  })
)

const oidc = new ExpressOIDC({
  issuer: \`https://\${process.env.OKTA_DOMAIN}/oauth2/default\`,
  client_id: process.env.CLIENT_ID,
  client_secret: process.env.CLIENT_SECRET,
  redirect_uri: 'http://localhost:3000/authorization-code/callback',
  scope: 'openid profile email',
  response_type: 'code',
})

// Mount Okta routes: /login, /logout, /authorization-code/callback
app.use(oidc.router)

app.get('/', (req, res) => {
  res.send(req.userContext ? \`Hello \${req.userContext.userinfo.name}\` : 'Hello stranger')
})

app.get('/profile', oidc.ensureAuthenticated(), (req, res) => {
  res.json(req.userContext.userinfo)
})

oidc.on('ready', () => {
  app.listen(process.env.PORT, () =>
    console.log(\`Listening on http://localhost:\${process.env.PORT}\`)
  )
})

oidc.on('error', (err) => {
  console.error('OIDC error', err)
})`,
      },
    ],
  },

  'spring-boot': {
    installCommand: '<!-- Add to pom.xml or build.gradle -->',
    setupSteps: [
      'Add okta-spring-boot-starter to pom.xml or build.gradle',
      'Set okta.oauth2.* properties in application.properties',
      'Optionally customise Spring Security in a @Configuration class',
      'Annotate endpoints or controllers with @PreAuthorize / @Secured',
      'Access user identity via @AuthenticationPrincipal',
    ],
    runCommand: './mvnw spring-boot:run',
    envVars: [],
    templates: [
      {
        filename: 'pom.xml (snippet)',
        language: 'xml',
        description: 'Maven dependency',
        code: `<dependencies>
  <!-- Okta Spring Boot Starter -->
  <dependency>
    <groupId>com.okta.spring</groupId>
    <artifactId>okta-spring-boot-starter</artifactId>
    <version>3.0.7</version>
  </dependency>

  <!-- Spring Security OAuth2 Resource Server -->
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-oauth2-resource-server</artifactId>
  </dependency>

  <!-- Spring Security OAuth2 Client (for login flow) -->
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-oauth2-client</artifactId>
  </dependency>

  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
  </dependency>
</dependencies>`,
      },
      {
        filename: 'application.properties',
        language: 'properties',
        description: 'Okta configuration properties',
        code: `# Okta OIDC settings
okta.oauth2.issuer=https://{{OKTA_DOMAIN}}/oauth2/default
okta.oauth2.client-id={{CLIENT_ID}}
okta.oauth2.client-secret={{CLIENT_SECRET}}

# Redirect after login
spring.security.oauth2.client.registration.okta.redirect-uri={{REDIRECT_URI}}

server.port=8080`,
      },
      {
        filename: 'SecurityConfig.java',
        language: 'java',
        description: 'Custom Spring Security configuration',
        code: `package com.example.demo;

import com.okta.spring.boot.oauth.Okta;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain configure(HttpSecurity http) throws Exception {
        http
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/", "/public/**").permitAll()
                .anyRequest().authenticated()
            )
            .oauth2Login(login -> login
                .defaultSuccessUrl("/profile", true)
            )
            .oauth2ResourceServer(rs -> rs.jwt(Customizer.withDefaults()));

        Okta.configureResourceServer401ResponseBody(http);
        return http.build();
    }
}`,
      },
      {
        filename: 'ProfileController.java',
        language: 'java',
        description: 'Protected REST endpoint',
        code: `package com.example.demo;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;

@RestController
public class ProfileController {

    @GetMapping("/api/profile")
    public Map<String, Object> profile(@AuthenticationPrincipal OidcUser user) {
        return Map.of(
            "name",  user.getFullName(),
            "email", user.getEmail(),
            "sub",   user.getSubject(),
            "claims", user.getClaims()
        );
    }
}`,
      },
    ],
  },

  'aspnet-core': {
    installCommand: 'dotnet add package Okta.AspNetCore',
    setupSteps: [
      'Add the Okta.AspNetCore NuGet package',
      'Configure Okta settings in appsettings.json',
      'Register Okta authentication in Program.cs',
      'Add [Authorize] to controllers or pages',
      'Access identity via User.Identity or HttpContext.User',
    ],
    runCommand: 'dotnet run',
    envVars: [
      { key: 'Okta__OktaDomain', description: 'Okta domain', value: (c) => `https://${ph(c, 'oktaDomain', '')}` },
      { key: 'Okta__ClientId', description: 'Client ID', value: (c) => ph(c, 'clientId', '') },
      { key: 'Okta__ClientSecret', description: 'Client Secret', value: (c) => ph(c, 'clientSecret', '') },
    ],
    templates: [
      {
        filename: 'appsettings.json',
        language: 'json',
        description: 'Okta configuration in appsettings',
        code: `{
  "Okta": {
    "OktaDomain": "https://{{OKTA_DOMAIN}}",
    "ClientId": "{{CLIENT_ID}}",
    "ClientSecret": "{{CLIENT_SECRET}}",
    "AuthorizationServerId": "default",
    "Scopes": "openid profile email"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*"
}`,
      },
      {
        filename: 'Program.cs',
        language: 'csharp',
        description: 'ASP.NET Core setup with Okta middleware',
        code: `using Okta.AspNetCore;
using Microsoft.AspNetCore.Authentication.Cookies;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllersWithViews();

builder.Services
    .AddAuthentication(options =>
    {
        options.DefaultScheme = CookieAuthenticationDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = OktaDefaults.MvcAuthenticationScheme;
    })
    .AddCookie()
    .AddOktaMvc(new OktaMvcOptions
    {
        OktaDomain = builder.Configuration["Okta:OktaDomain"],
        ClientId = builder.Configuration["Okta:ClientId"],
        ClientSecret = builder.Configuration["Okta:ClientSecret"],
        AuthorizationServerId = builder.Configuration["Okta:AuthorizationServerId"],
        Scope = builder.Configuration["Okta:Scopes"]?.Split(' ') ?? new[] { "openid", "profile", "email" },
    });

var app = builder.Build();

app.UseHttpsRedirection();
app.UseStaticFiles();
app.UseRouting();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllerRoute("default", "{controller=Home}/{action=Index}/{id?}");

app.Run();`,
      },
      {
        filename: 'Controllers/ProfileController.cs',
        language: 'csharp',
        description: 'Protected MVC controller',
        code: `using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace MyApp.Controllers;

[Authorize]
public class ProfileController : Controller
{
    public IActionResult Index()
    {
        var name  = User.FindFirstValue("name")
                  ?? User.FindFirstValue(ClaimTypes.Name);
        var email = User.FindFirstValue("email")
                  ?? User.FindFirstValue(ClaimTypes.Email);
        var sub   = User.FindFirstValue("sub")
                  ?? User.FindFirstValue(ClaimTypes.NameIdentifier);

        var model = new { Name = name, Email = email, Subject = sub };
        return View(model);
    }

    [HttpPost]
    public IActionResult Logout()
    {
        return new SignOutResult(
            new[] { OktaDefaults.MvcAuthenticationScheme,
                    CookieAuthenticationDefaults.AuthenticationScheme }
        );
    }
}`,
      },
    ],
  },
}

export function getCodeExample(sdkId: string): SDKCodeExample {
  const base = RAW[sdkId]
  if (!base) throw new Error(`No code example for SDK: ${sdkId}`)
  return { sdkId, ...base }
}

export function renderTemplate(sdkId: string, filename: string, cfg: Cfg): string {
  const example = RAW[sdkId]
  if (!example) return ''
  const tpl = example.templates.find((t) => t.filename === filename)
  if (!tpl) return ''
  return fill(tpl.code, cfg)
}

export function getEnvFileContent(sdkId: string, cfg: Cfg): string {
  const example = RAW[sdkId]
  if (!example?.envVars?.length) return ''
  return example.envVars.map((e) => `${e.key}=${e.value(cfg)}`).join('\n')
}
