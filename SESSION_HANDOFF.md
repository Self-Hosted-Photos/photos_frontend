# 🤝 Session Handoff — photos_frontend

> **Repo-level handoff.** Only written when a session is focused heavily on this repo.  
> Always read `photos_infra/SESSION_HANDOFF.md` first for project-wide context.
>
> **To resume:** *"Read `photos_frontend/SESSION_HANDOFF.md` and the project-level handoff. State the next frontend task and the exact file to open."*  
> **To write:** Say *"write handoff"* at end of session.

---

## 🔄 CURRENT STATE
> Overwritten each session. Do not manually edit.

**Last Updated:** 2026-04-27  
**Sprint:** Sprint 1 — NOT STARTED (backend fully tested; ready to scaffold)

---

### ⏭️ Resume Here

**Next task:** `S1-001` — Scaffold Vite + React + TypeScript  
**Hard dependency:** `photos_backend S1-001` AND `photos_backend S1-003` must be live before building auth pages (`S1-005`). The scaffold (`S1-001`) and design system (`S1-002`) can be done without the backend.

**Scaffold steps for S1-001:**
1. `npm create vite@latest . -- --template react-ts`
2. Configure `vite.config.ts` with proxy: `/api/v1` → `http://localhost:8000`
3. Set up `tsconfig.json` strict mode + `@/` path alias → `src/`
4. Install: `axios`, `react-router-dom`, `zustand`, `eslint`, `prettier`, `vitest`, `@testing-library/react`
5. Add scripts: `type-check`, `lint`, `test`
6. Dev server port: `5173` (do not change — port reserved for user frontend)

---

### ✅ Completed This Repo

*No code written yet.*

---

### 🔄 In Progress

*Nothing in progress.*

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
