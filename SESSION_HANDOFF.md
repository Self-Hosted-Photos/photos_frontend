# 🤝 Session Handoff — photos_frontend

> **Repo-level handoff.** Only written when a session is focused heavily on this repo.  
> Always read `photos_infra/SESSION_HANDOFF.md` first for project-wide context.
>
> **To resume:** *"Read `photos_frontend/SESSION_HANDOFF.md` and the project-level handoff. State the next frontend task and the exact file to open."*  
> **To write:** Say *"write handoff"* at end of session.

---

## 🔄 CURRENT STATE
> Overwritten each session. Do not manually edit.

**Last Updated:** 2026-04-28  
**Sprint:** Sprint 1 — ALL 6 TASKS COMPLETE ✅ — 45/45 tests passing  
**Sprint 2:** NOT STARTED — 5 tasks remaining

---

### ⏭️ Resume Here

**Sprint 1 is done.** All auth screens, routing, API client, and design system are complete and tested.

**Next task:** `S2-001` — Upload dropzone with drag-and-drop and progress tracking  
**Depends on:** `photos_backend S2-003` (upload endpoint) must be live. Backend is complete and confirmed E2E tested — bring up the Docker stack with `docker compose up -d && alembic upgrade head`.

---

### ✅ Completed This Repo

#### S1-001 — Vite + React + TypeScript Scaffold ✅
- `package.json`, `vite.config.ts`, `tsconfig.json`, `eslint.config.js`, `.prettierrc`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/vite-env.d.ts`, `src/test/setup.ts`
- Vitest 2 (jsdom), `@testing-library/react`, `axios-mock-adapter`, `@/` path alias wired in Vite + TS
- `type-check` ✅ · `lint` ✅ · `test --run` ✅

#### S1-002 — Design System ✅
- `src/styles/variables.css` — full token set: colours (dark neutral palette), spacing (4px base), type scale, radius, shadows, transitions, z-index
- `src/styles/global.css` — box-sizing reset, body/typography baseline, focus rings, dark scrollbar, utility classes
- `src/styles/components.css` — buttons (4 variants + size modifiers), inputs, cards, badges, divider, spinner, skeleton, alert strip, empty state
- `src/main.tsx` imports all three CSS files

#### S1-003 — API Client ✅ (7/7 tests)
- `src/lib/authStore.ts` — Zustand store: `accessToken`, `user` (AuthUser: sub/email/role/status), `setAuth`, `setAccessToken`, `clearAuth`
- `src/lib/apiClient.ts` — axios instance (`baseURL: '/api/v1'`, `withCredentials: true`); request interceptor attaches Bearer token (skips `/auth/refresh`); 401 interceptor: `!accessToken` guard (login-failure 401s don't trigger refresh), concurrent queue for simultaneous 401s, refresh → retry; `authCallbacks.onUnauthenticated` object for mutable export
- `src/lib/__tests__/apiClient.test.ts` — 7 tests

#### S1-004 — Router + AuthContext + ProtectedRoute ✅ (10/10 tests)
- `src/lib/jwt.ts` — `decodeJwtPayload()` (base64url → base64 + padding, `atob` decode)
- `src/contexts/AuthContext.tsx` — `AuthProvider`: silent session restore on mount, `login()`, `logout()`, wires `authCallbacks.onUnauthenticated` to `navigate('/login')`; `useAuth()` hook
- `src/router/ProtectedRoute.tsx` — spinner while `isLoading`; redirects unauthenticated to `/login`; redirects `status=pending` to `/pending-approval`; renders `<Outlet />` for active users
- `src/router/index.tsx` — `AppRouter` (BrowserRouter + AuthProvider); 5 public routes + 3 protected under ProtectedRoute; fallback `/` → `/library`
- 8 placeholder pages created; `src/App.tsx` wired to `AppRouter`
- `src/router/__tests__/ProtectedRoute.test.tsx` (5 tests) · `src/contexts/__tests__/AuthContext.test.tsx` (5 tests)

#### S1-005 — Register + Login Pages ✅ (18/18 tests)
- `src/components/ui/Button.tsx` — variant (primary/secondary/ghost/danger), size (sm/md/lg), isLoading, fullWidth; forwards all button HTML attributes
- `src/components/ui/Input.tsx` — label, error, `aria-describedby` wiring, `role="alert"` error span
- `src/components/auth/RegisterForm.tsx` — 5-field form; client-side validation (required, email format, emails match, password ≥8, passwords match); 201 → success state; 409 CONFLICT + 5xx error handling
- `src/components/auth/LoginForm.tsx` — email/password; 200 → `login()` + navigate `/library`; 403 ACCOUNT_PENDING → `/pending-approval`; 401 inline error
- `src/pages/LoginPage.tsx`, `src/pages/RegisterPage.tsx` — card-layout wrappers (max-w 400px / 440px)
- `src/components/auth/__tests__/LoginForm.test.tsx` (8 tests) · `src/components/auth/__tests__/RegisterForm.test.tsx` (10 tests)

#### S1-006 — VerifyEmail + PendingApproval Pages ✅ (10/10 tests)
- `src/pages/VerifyEmailPage.tsx` — reads `?token=` via `useSearchParams`; calls `GET /auth/verify-email` on mount; success / error states; resend button → `POST /auth/resend-verification`; loading/sent/failed resend states
- `src/pages/PendingApprovalPage.tsx` — finalized with `data-testid` attributes, logout button
- `src/pages/__tests__/VerifyEmailPage.test.tsx` (7 tests) · `src/pages/__tests__/PendingApprovalPage.test.tsx` (3 tests)

---

### 🔄 In Progress

*Nothing in progress. Sprint 1 fully complete.*

---

### ⚠️ Frontend-Specific Decisions

| Decision | Detail |
|---|---|
| State management | Zustand for auth store + any global state. No Redux. |
| API calls | ALL network calls go through `src/lib/apiClient.ts` — never raw fetch/axios in components |
| Token storage | Access token in Zustand store (memory). Refresh token in httpOnly cookie (backend sets it). |
| 401 handling | `apiClient` intercepts 401 → calls `/auth/refresh` → retries original request. If refresh fails → logout + redirect `/login` |
| Dev CORS | Use Vite proxy. Never set CORS headers manually in frontend. |
| Port | User frontend: `5173`. Admin panel: `5174`. Never swap these. |
| Design system | CSS variables in `src/styles/variables.css`. No inline `style={{}}` for static values. Dark neutral palette (photo library feel). |

---

### 🚧 Frontend Gotchas

- **httpOnly cookie cross-origin**: Refresh token cookie is httpOnly. It will NOT work cross-origin. Must use Vite proxy (`/api/v1` → backend) so cookie appears same-origin. Set this up on Day 1, test login before building anything else on top of it.
- **HEIC files**: `accept="image/jpeg,image/png,image/heic,image/gif"` in the upload input. Browser can't preview HEIC natively — show filename only, no preview thumbnail until backend generates one.
- **IntersectionObserver for infinite scroll**: Use a sentinel `<div>` at the bottom of the grid, not scroll event listeners. Much better perf.
- **XHR not fetch for uploads**: Use `XMLHttpRequest` for media uploads (not `fetch`) — only XHR fires real `onprogress` upload events.

---

### 🗂️ Frontend Directory Structure (target layout)

```
src/
  lib/
    apiClient.ts         ← axios wrapper with JWT + refresh interceptor
    authStore.ts         ← Zustand store for access token + user
  router/
    index.tsx            ← all routes
    ProtectedRoute.tsx   ← redirects unauthenticated users
  contexts/
    AuthContext.tsx      ← user, login(), logout(), isLoading
  pages/
    LoginPage.tsx
    RegisterPage.tsx
    VerifyEmailPage.tsx
    PendingApprovalPage.tsx
    LibraryPage.tsx      ← main authenticated view
    AlbumsPage.tsx
    AlbumDetailPage.tsx
    PublicSharePage.tsx
  components/
    ui/                  ← Input, Button, Modal, Toast
    auth/                ← LoginForm, RegisterForm
    media/               ← MediaGrid, MediaCard, MediaDetailModal
    upload/              ← UploadDropzone, UploadProgress
    albums/              ← AlbumCard, CreateAlbumModal
    sharing/             ← ShareDialog
    layout/              ← AppLayout, Header
  hooks/
    useMedia.ts
    useUpload.ts
    useTimeline.ts
    useSharing.ts
  styles/
    variables.css        ← design tokens
    global.css           ← resets + base
    components.css       ← shared component styles
```

---

## 📋 SESSION LOG

| # | Date | Summary | Files Modified | Next Up |
|---|---|---|---|---|
| 1 | 2026-04-18 | Repo-level handoff template created. No code yet. | `SESSION_HANDOFF.md` (created) | S1-001 Vite scaffold (can start anytime; S1-005 needs backend auth first) |
| 2 | 2026-04-27 | No frontend code changes. Backend E2E testing complete (89/89 tests + full Postman walkthrough). Backend is confirmed ready for frontend integration. | — | S1-001 Vite + React + TypeScript scaffold |
| 3 | 2026-04-28 | Sprint 1 fully complete. S1-001 Vite scaffold, S1-002 design system, S1-003 API client (concurrent 401 queue, `!accessToken` guard, `authCallbacks` object), S1-004 Router+AuthContext+ProtectedRoute (silent session restore), S1-005 Register+Login pages (client-side validation, server error handling), S1-006 VerifyEmail+PendingApproval pages (resend flow). Fixed apiClient lint warning (eslint-disable for useAuth co-export). 45/45 tests, type-check ✅, lint ✅. | 30+ files created; TASKS.md updated | S2-001 Upload dropzone (needs Docker stack up + backend upload endpoint) |
