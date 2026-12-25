# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Wheelswise - a motor insurance web app for the Kenyan market (sold under the "Med-Gen Insurance" brand). Users compare and buy **Comprehensive** or **Third Party (TPO)** cover for private, commercial, and PSV vehicles, then pay (M-Pesa / card). Next.js 15 App Router + TypeScript + Tailwind v4.

## Commands

Package manager is **pnpm** (enforced via `packageManager` field - do not use npm/yarn).

```bash
pnpm dev            # dev server (Next.js + Turbopack)
pnpm build          # production build
pnpm start          # serve production build
pnpm lint           # next lint (eslint, next/core-web-vitals + next/typescript + prettier)
pnpm format         # prettier --write
pnpm format:check   # prettier --check
```

There is **no test framework configured** - no test runner, no test files. Do not assume `pnpm test` exists.

Requires `NEXT_PUBLIC_API_BASE_URL` (backend API base, no version suffix - endpoints in `utilities/endpoints.ts` are appended to it). Set it in `.env.local`.

## Architecture

### The insurance purchase funnel is the core of the app

A linear, multi-step quote-and-buy flow. Each step is its own page under the `app/(vehicle-policy)/` route group, and progress is tracked by `coverStep` (a number) in `useInsuranceStore`. The route group's `layout.tsx` is a pass-through - **step gating/progress lives in the page components and the store, not the layout.** Order:

`/cover-type` → `/motor-type/[product_type]` → `/vehicle-value` → `/motor-subtype` → `/vehicle-details` → `/personal-details` → `/signup` → `/otp-verify` → `/dashboard` (→ `/dashboard/payment-method` → `/dashboard/payment-summary`).

State entered at each step is persisted to localStorage so the funnel survives reloads. When editing the funnel, remember a change to one step's store shape can break later steps that read it.

### State: four persisted Zustand stores

All under `stores/`, all use `persist` middleware → localStorage. The localStorage key is **not** the file name:

| Store | localStorage key | Holds |
|---|---|---|
| `useInsuranceStore` | `motor-insurance-details` | `cover`, `motorType`, `vehicleValue`, `motorSubtype`, `coverStep`, `tpoOption`, benefit ids, referral code |
| `useVehicleStore` | `vehicle-info-store` | selected motor type, value, seating capacity, tonnage, full vehicle-details form (`reset()`) |
| `usePersonalDetailsStore` | `personal-details-store` | first/last name, phone, email, id, KRA pin (`resetPersonalDetails()`) |
| `useUserStore` | `user-profile-store` | authenticated `UserProfile` (`resetProfile()`) |

These keys are duplicated as string literals in `utilities/axios-client.ts` (`forceLogout`) and `components/auth/ClearClientState.tsx` for state-wipe - **if you add/rename a persisted store, update both of those lists too.**

### Surviving a reload (page drafts)

Mobile browsers reload the page when the customer toggles "Desktop site" (pull-to-refresh does too), so every funnel page must come back as it was:

- **Never initialise `useState` (or `useForm` defaults) from a persisted store.** Zustand's `persist` reports the empty initial state to React during SSR and hydration (`api.getInitialState`), so a value copied in at mount is empty after a reload. Read store values during render, and make store-based redirects only after hydration (`useHydrated()`), never during render.
- **Keep in-progress input in a page draft:** `usePageDraft(key, initial)` (a `useState` mirrored to sessionStorage) or `useFormDraft(key, form, fields)` for react-hook-form, both in `hooks/usePageDraft.ts`. A draft is restored only when the page itself is (re)loaded; arriving at a page in-app starts it fresh, as before. Draft keys must not depend on store values (they read empty at hydration). Never draft passwords, OTPs or card numbers. Drafts live in sessionStorage, which logout and `ClearClientState` already clear.

### Auth & token lifecycle

Cookie names are centralized in `utilities/constants.ts` - never hardcode them. Two-token model, and both cookies are only ever written through the helpers in `utilities/auth-cookies.ts`:

- **`__server_token__`** (access token): `httpOnly: false` so client JS can read it for `Authorization` headers via `nookies`. Lasts as long as the token (its JWT `exp`; 15 min if it isn't a JWT).
- **`__refresh_token__`**: `httpOnly: true`, 30 days, rewritten on every refresh (so a sliding 30 days). Always written server-side; page scripts can never read it.

**Sessions are refreshed in `middleware.ts`, before the page renders.** On every page request (files like `/logo.svg` are skipped), an access token that is missing or within a minute of expiring is traded for new tokens via `utilities/refresh-session.ts`, and the new cookies are set on the response (Next.js also hands them to that request's `cookies()`). Concurrent requests with the same refresh token share one refresh for 10 s (one the backend failed to answer, only while it runs). Outcomes:
- Refreshed or valid: signed in. `/`, `/login`, `/register` redirect to `/dashboard` (keeping `?ref=`).
- Refresh refused by the backend (400/401/403), or an expired token with no refresh token: the session is over. `/dashboard/*` redirects to `/`; **on a page load only** (`Sec-Fetch-Mode: navigate`) the cookies are cleared and `clear_client_state=1` is set. Background fetches (client navigations, prefetches; Next.js strips its router headers from middleware, so they can't be told apart) never clear cookies or wipe data, as they can race another request's refresh.
- Backend unavailable (network, timeout, 5xx): nothing is cleared, and the next request tries the refresh again. `/dashboard` itself renders, saying it couldn't load (see below); other `/dashboard/*` pages redirect to `/login`.

**The dashboard never logs anyone out over a backend failure.** `app/(auth)/dashboard/page.tsx` loads through `loadCustomerData()` (`utilities/customer-data.ts`), which tells a session the backend refused (401/403, then a refused refresh, or a fresh token refused too) from a backend failure (5xx, a timeout after 10 s, a network error). Only the first goes to `/api/logout`. If the profile fails otherwise, or the page has no unexpired access token (the middleware couldn't refresh), the page shows `components/dashboard/LoadFailed.tsx`, whose Try again re-renders the page through the middleware. A failed policies or vehicles call shows that in its own tab, and the Home counts show a dash rather than 0. Use `loadCustomerData()`, not `getData()`, wherever a failure must not read as "nothing there" or as a logout.

`components/auth/ClearClientState.tsx` (mounted in the root layout) reads `clear_client_state` on mount (i.e. on the next full page load), resets all Zustand stores, clears the relevant localStorage/sessionStorage keys, then deletes the cookie.

**401 refresh-then-retry also exists in two other places** and must stay consistent:
- Server: `apiHandler`/`postHandler` in `utilities/api.ts` call `refreshAccessToken()` (`utilities/refresh-token.ts`) on a 401 and retry once, else throw. A Server Component render can't set cookies, so there the new token only serves that render; the middleware normally refreshes first.
- Client: `axiosAuthClient` interceptor in `utilities/axios-client.ts` POSTs `/api/refresh`, queues concurrent requests during a single refresh, retries. Only a 401 from `/api/refresh` (refresh token refused) calls `forceLogout()` → `/api/logout`; a 503 (backend unavailable) just fails the request. Use `axiosAuthClient` for every authenticated client call; a 401 on the public `axiosClient` logs the customer out at once.

**Login is staged, not immediate**: `utilities/login-flow.ts` stashes a `PendingLoginSession` in sessionStorage and only writes auth cookies in `finalizePendingLogin()` (after OTP), through the `startSession` server action (`app/actions/session.ts`) so the refresh cookie is httpOnly; it then dispatches an `auth:changed` window event. KYC status rides along in the `__kyc_status__` cookie.

### API layer: server helpers vs. client axios

- **Server-side data access** uses `fetch` wrappers in `utilities/api.ts`, called from Server Components / route handlers / server actions. Note the error contract: `apiHandler`/`postHandler` **throw**, but the public `getData()` / `postData()` wrappers **swallow errors and return `{ results: [] }` / `{}`** - callers of those won't see failures, so check which you're using.
- **Client-side requests** use the two axios instances in `utilities/axios-client.ts`: `axiosClient` (public/unauthenticated) and `axiosAuthClient` (injects the token from the cookie + does the refresh dance; don't pass a token captured at render instead). `utilities/axios-server.ts` is a bare instance for server use.
- **Next route handlers** under `app/api/*` exist mainly to set/clear `httpOnly` cookies the client can't (`/api/signup`, `/api/refresh`, `/api/logout`, `/api/vehicle/new`) and to proxy (`/api/pdf-proxy`, `/api/double-insurance`). **Server Actions** live in `app/actions/*` (e.g. `otp.ts`, `link-policy.ts`, `session.ts`).

All API endpoint paths live in `utilities/endpoints.ts` - add new ones there rather than inlining.

### Routing & SEO

Two distinct surfaces share `app/`:
1. **The app**: `(vehicle-policy)/` funnel + `(auth)/` (login, signup, otp, forgot-password, dashboard, support). Route groups `(...)` are organizational only.
2. **Marketing/SEO pages** at the root: `about`, `faqs`, `guides/[slug]`, `motor-insurance` (+ `motor-insurance/[vehicle]`: private-car, commercial-vehicle, psv, motorbike), `comprehensive-insurance`, `third-party-insurance`, `car-tools`, `terms`.

**SEO rules (the site is `https://wheelswise.medgeninsurance.com`):**
- The address, brand names and contact details live only in `utilities/site.ts` (`SITE_URL` falls back to the production host; `NEXT_PUBLIC_SITE_URL` overrides it for staging). Never hard-code the host.
- Every public page exports `metadata = pageMetadata({ title, description, path })` from `utilities/seo.ts`. Next.js merges metadata shallowly, so a page that sets its own `openGraph` or `alternates` by hand loses the layout's share image or inherits a wrong canonical. The root layout deliberately has **no** canonical. Pages that must stay out of search set `robots: { index: false }` (the funnel steps, dashboard, OTP and PIN reset already do).
- Structured data goes through `components/seo/JsonLd` with the builders in `utilities/seo.ts`. `GlobalJsonLd` (root layout) emits the Organization, operator (Med-Gen) and WebSite nodes; the WebSite `alternateName` list is what Google may show as the site name, so never put misspellings there.
- Page copy for guides, vehicle pages and FAQs lives in `content/` (`guides.ts`, `vehicle-cover.ts`, `faqs.tsx`). The sitemap, the index pages and the FAQ structured data are built from those lists, so adding an entry there is enough. A guide's `updated` date is the last change to what it says (it feeds `dateModified` and the sitemap's `lastmod`).
- New public page: add its path to `PAGES` in `app/sitemap.ts`. A private path that shouldn't even be crawled goes in `app/robots.ts` (never block `/_next/`: Google needs the CSS, JS and images there).
- The share image is `app/og.png/route.tsx` (rendered at build time); icons are `app/favicon.ico`, `app/icon.svg`, `app/icon.png`, `app/apple-icon.png`, built from the wheel mark in `public/logo.svg`.
- The old town pages (`/motor-insurance/nairobi` etc.) 308-redirect to `/motor-insurance` (`next.config.ts`).

## Conventions

- **Path aliases** (`tsconfig.json`): `@/*` (root), plus `@components/*`, `@utilities/*`, `@types/*`, `@public/*`. shadcn aliases components to `@/components`, utils to `@/lib/utils`.
- **UI**: shadcn/ui (new-york style, neutral base) in `components/ui/`; feature components grouped by domain folder. Custom `Field*` primitives in `components/ui/field.tsx`. Icons from `lucide-react`. `cn()` from `lib/utils.ts`. Brand color `#397397`.
- **Forms**: React Hook Form + Zod; shared schemas/validators in `utilities/validation-schemas.ts`.
- **Tailwind v4** via PostCSS (`@tailwindcss/postcss`) - no `tailwind.config.js`; tokens are in `app/globals.css`. `tw-animate-css` for animations.
- **Shared types** live in `types/data.d.ts`.
- **Toasts**: `sonner` (`<Toaster>` mounted in root layout, top-center). Top progress bar: `nextjs-toploader`.
- **Do not auto-commit** - make changes and let the user review/commit.
