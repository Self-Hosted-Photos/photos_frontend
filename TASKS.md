# photos_frontend — Sprint Task Board

> Last updated: April 18, 2026  
> Sprint 1: Apr 21–27 | Sprint 2: Apr 28–May 4 | MVP: May 4

---

## 🏃 Sprint 1 (Apr 21–27) — Auth screens, routing scaffold, and API client set up; users can register and log in

### In Progress
<!-- Move tasks here when you start them -->

### Todo

- [ ] **[S1-001]** `Scaffold Vite + React + TypeScript project` · `size: S` · `~4h`
  - **What**: Initialise the frontend project with `npm create vite@latest . -- --template react-ts`. Configure `vite.config.ts` with dev proxy (`/api/v1` → `localhost:8000`) so no CORS issues in local dev. Set up `tsconfig.json` with strict mode. Install ESLint + Prettier + Vitest. Add `npm run type-check` (`tsc --noEmit`) and `npm run lint` scripts. Set up path aliases (`@/` → `src/`).
  - **Files**: `package.json`, `vite.config.ts`, `tsconfig.json`, `eslint.config.js`, `src/main.tsx`, `src/App.tsx`
  - **LLD ref**: User Frontend — React 18 + Vite + TypeScript (ARCHITECTURE.md §3.1)
  - **Done when**: `npm run dev` serves app at `localhost:5173` with React logo; `npm run type-check` exits 0; `npm run lint` exits 0; `npm test` runs Vitest and reports 0 tests (no errors)
  - **Depends on**: —

- [ ] **[S1-002]** `Set up design system (CSS variables, global styles, typography)` · `size: S` · `~4h`
  - **What**: Create a CSS design system with custom properties for the full colour palette (dark neutral grays for photo library, accent colour), spacing scale (4px base), typography scale (Inter or system-ui font). Create `src/styles/variables.css` (tokens), `src/styles/global.css` (resets, base styles, utility classes), `src/styles/components.css` (shared component styles). Import into `main.tsx`.
  - **Files**: `src/styles/variables.css`, `src/styles/global.css`, `src/styles/components.css`
  - **LLD ref**: User Frontend — Responsive layout (ARCHITECTURE.md §3.1)
  - **Done when**: CSS variables defined for colours, spacing, and type scale; applying `var(--color-accent)` in a component reflects the correct colour; `body` uses the correct font; no unstyled text visible on page load
  - **Depends on**: S1-001

- [ ] **[S1-003]** `Build API client with JWT auto-attach and refresh interceptor` · `size: S` · `~4h`
  - **What**: Create `src/lib/apiClient.ts` as an `axios` (or `fetch`-based) wrapper. On every request, reads the current access token from memory/localStorage and attaches `Authorization: Bearer {token}`. On 401 response, automatically calls `POST /auth/refresh` using the httpOnly refresh cookie, stores the new access token, and retries the original request. If refresh also fails (401), calls `logout()` and redirects to `/login`. Also create `src/lib/authStore.ts` (Zustand or Context) to hold the in-memory access token.
  - **Files**: `src/lib/apiClient.ts`, `src/lib/authStore.ts`
  - **LLD ref**: JWT dual-token strategy (ADR-003), Auth flow (LLD.md §7)
  - **Done when**: Vitest unit test: mock 401 response → interceptor calls `/auth/refresh` → retries with new token → original request resolves; mock refresh failure → `logout()` called; Bearer header present on all non-public requests
  - **Depends on**: S1-001

- [ ] **[S1-004]** `Set up React Router + protected route guard + AuthContext` · `size: S` · `~4h`
  - **What**: Install `react-router-dom v6`. Create `src/router/index.tsx` with routes: `/login`, `/register`, `/verify-email`, `/pending-approval`, `/library` (protected), `/albums` (protected), `/album/:id` (protected), `/share/:token` (public). Create `AuthContext` providing `user`, `login()`, `logout()`, `isLoading`. Create `ProtectedRoute` component that redirects to `/login` if unauthenticated, to `/pending-approval` if account is pending.
  - **Files**: `src/router/index.tsx`, `src/contexts/AuthContext.tsx`, `src/router/ProtectedRoute.tsx`
  - **LLD ref**: User Frontend — Authentication UI, routing (ARCHITECTURE.md §3.1)
  - **Done when**: Visiting `/library` without auth redirects to `/login`; after login, redirects to `/library`; `AuthContext.user` contains decoded JWT claims; page refresh preserves auth state (re-validates token via `/auth/refresh`); pending user sees `/pending-approval` page
  - **Depends on**: S1-001, S1-003

- [ ] **[S1-005]** `Build Register and Login pages` · `size: M` · `~8h`
  - **What**: Implement Register and Login pages. `RegisterPage` has form fields: full name, email, confirm email, password, confirm password. On submit: `POST /auth/register` → show "check your email" confirmation. `LoginPage`: email + password → `POST /auth/login` → store access token → redirect to `/library`. Both forms: client-side validation (empty field, email format, password ≥ 8 chars, passwords-match), server error display (wrong password: "Invalid credentials", ACCOUNT_PENDING: redirect to pending page), loading state on submit button. Style with design system from S1-002.
  - **Files**: `src/pages/RegisterPage.tsx`, `src/pages/LoginPage.tsx`, `src/components/auth/RegisterForm.tsx`, `src/components/auth/LoginForm.tsx`, `src/components/ui/Input.tsx`, `src/components/ui/Button.tsx`
  - **LLD ref**: Auth Endpoints — register, login (LLD.md §5), ACCOUNT_PENDING error code (LLD.md §5)
  - **Done when**: Register form submits and shows email confirmation message; Login form with correct credentials redirects to `/library`; incorrect password shows inline error; pending user redirected correctly; forms show loading spinner during API call; all UI IDs are unique (for browser testing)
  - **Depends on**: S1-002, S1-003, S1-004

- [ ] **[S1-006]** `Build Email verification and Pending approval pages` · `size: S` · `~4h`
  - **What**: `VerifyEmailPage` extracts `token` from URL query params and on mount calls `GET /auth/verify-email?token={token}`. On success: show "Email verified! Awaiting admin approval." message. On error (invalid/expired token): show "Verification link is invalid or expired" with a "Resend verification email" button. `PendingApprovalPage` shows explanation that an admin will approve the account and provides a logout link.
  - **Files**: `src/pages/VerifyEmailPage.tsx`, `src/pages/PendingApprovalPage.tsx`
  - **LLD ref**: Auth Endpoints — verify-email, resend-verification (LLD.md §5)
  - **Done when**: Visiting `/verify-email?token=valid_token` shows success message; visiting with invalid token shows error + resend button; resend button calls `POST /auth/resend-verification` and shows confirmation toast; pending approval page renders with logout link
  - **Depends on**: S1-003, S1-004

### Done ✅
<!-- Move completed tasks here with completion date -->

---

## 🏃 Sprint 2 (Apr 28–May 4) — Full media library (upload, grid, timeline, albums, sharing) working end-to-end

### Todo

- [ ] **[S2-001]** `Build photo upload component with drag-and-drop and progress tracking` · `size: M` · `~8h`
  - **What**: Create `UploadDropzone` component (drag-and-drop zone + click-to-browse). Accept JPEG, PNG, HEIC, GIF. For each file: display filename + size + progress bar. Use `XMLHttpRequest` (not fetch) so upload progress events fire. On success: add uploaded media to local state without full page reload. Support uploading multiple files simultaneously (max 10). Show success/error state per file. Create floating upload progress panel visible while uploads are in progress.
  - **Files**: `src/components/upload/UploadDropzone.tsx`, `src/components/upload/UploadProgress.tsx`, `src/components/upload/UploadProgressPanel.tsx`, `src/hooks/useUpload.ts`
  - **LLD ref**: Upload flow (LLD.md §7 Flow 1), Media Endpoints — POST /media/upload (LLD.md §5), QUOTA_EXCEEDED error code (LLD.md §5)
  - **Done when**: Dragging files onto dropzone shows accepted files; upload begins immediately; progress bars update in real time; 413 FILE_TOO_LARGE error shown per-file; 422 QUOTA_EXCEEDED shown as global banner; successfully uploaded photos appear in grid without refresh
  - **Depends on**: photos_backend S2-003 (upload endpoint live)

- [ ] **[S2-002]** `Build media library grid with infinite scroll` · `size: M` · `~8h`
  - **What**: Create `LibraryPage` as the main authenticated view. `MediaGrid` renders a responsive CSS grid of `MediaCard` components. Each `MediaCard` shows the thumbnail (`GET /media/{id}/thumbnail`) with a hover overlay (date, file name). Clicking a card opens `MediaDetailModal` (full-size via `GET /media/{id}/stream`, metadata, delete button). Implement infinite scroll using `IntersectionObserver` on a sentinel element at the bottom of the grid to fetch the next page. Show loading skeletons while fetching. Handle empty state ("No photos yet — upload your first photo").
  - **Files**: `src/pages/LibraryPage.tsx`, `src/components/media/MediaGrid.tsx`, `src/components/media/MediaCard.tsx`, `src/components/media/MediaDetailModal.tsx`, `src/hooks/useMedia.ts`
  - **LLD ref**: Media Endpoints — GET /media, GET /media/{id}/thumbnail, GET /media/{id}/stream (LLD.md §5)
  - **Done when**: Library page loads and renders thumbnails from API; scrolling to bottom loads next page automatically; clicking thumbnail opens full-size modal; skeleton placeholders shown while loading; deleting from modal removes card from grid without reload
  - **Depends on**: photos_backend S2-004 (media listing endpoints), S2-001

- [ ] **[S2-003]** `Build timeline grouping view` · `size: S` · `~4h`
  - **What**: Add a `TimelineView` toggle to the Library page (alongside the grid view). Timeline groups photos by month/year using `GET /media/timeline`. Renders each group with a sticky month/year header and a mini-grid of thumbnails below. Allow toggling between Grid and Timeline modes via a view-mode button in the Library header. Store view preference in `localStorage`.
  - **Files**: `src/components/media/TimelineView.tsx`, `src/hooks/useTimeline.ts`
  - **LLD ref**: Media Endpoints — GET /media/timeline (LLD.md §5), Media grid/timeline view (ARCHITECTURE.md §3.1)
  - **Done when**: Timeline toggle button visible on LibraryPage; switching to timeline shows month headers with photos grouped underneath; sticky headers stay visible while scrolling; switching back to grid works; selected view persists after page refresh
  - **Depends on**: S2-002

- [ ] **[S2-004]** `Build Albums pages (list, detail, create)` · `size: S` · `~4h`
  - **What**: `AlbumsPage` renders a grid of `AlbumCard` components (cover image or placeholder, title, media count). "New Album" button opens `CreateAlbumModal` (title + description fields). `AlbumDetailPage` (route `/album/:id`) shows the album's media in a grid with an "Add Photos" button (opens media picker modal to select from library) and a delete-from-album action per photo. Album deletion from the list page shows a confirmation dialog.
  - **Files**: `src/pages/AlbumsPage.tsx`, `src/pages/AlbumDetailPage.tsx`, `src/components/albums/AlbumCard.tsx`, `src/components/albums/CreateAlbumModal.tsx`, `src/components/albums/PhotoPickerModal.tsx`
  - **LLD ref**: Album Endpoints (LLD.md §5), Album Aggregate invariants (LLD.md §4)
  - **Done when**: Albums page lists all user albums; create modal submits successfully and new album appears; album detail shows correct photos; adding photo via picker calls `POST /albums/{id}/media`; removing photo calls `DELETE /albums/{id}/media/{media_id}`; delete album shows confirmation and removes from list
  - **Depends on**: photos_backend S2-005 (album endpoints), S2-002

- [ ] **[S2-005]** `Build Share dialog and Public share view page` · `size: S` · `~4h`
  - **What**: Add a Share button to `MediaDetailModal`. Clicking opens `ShareDialog` with two options: "Generate public link" (`share_type=public_link`, shows copy-to-clipboard field with generated URL) and "Share with user" (email search field → `POST /shares`). Create `PublicSharePage` at route `/share/:token` — unauthenticated route that calls `GET /public/{token}` and renders the shared media/album. Show expired-link error state. Add share management to user settings (list active shares, revoke).
  - **Files**: `src/components/sharing/ShareDialog.tsx`, `src/pages/PublicSharePage.tsx`, `src/hooks/useSharing.ts`
  - **LLD ref**: Share Endpoints (LLD.md §5), Public Share Flow (LLD.md §7 Flow 2), sharing UI (ARCHITECTURE.md §3.1)
  - **Done when**: Share button in media modal opens dialog; "Generate public link" creates share and shows copyable URL; opening the URL while logged out renders the public share page with the photo; expired/invalid token shows friendly error; revoking a share removes it from the list
  - **Depends on**: photos_backend S2-006 (sharing endpoints), S2-002

### Done ✅

---

## 📦 Post-MVP Backlog

- [ ] **[BACKLOG-001]** `Video playback with HTTP range requests` · reason: Photo-only MVP is sufficient; video player UI requires additional work after backend video support is added
- [ ] **[BACKLOG-002]** `Map view for geotagged photos` · reason: GPS data is captured at upload; map UI (using Leaflet/Mapbox) is a day-2 feature — deferred post-MVP
- [ ] **[BACKLOG-003]** `OAuth login buttons (Google / GitHub)` · reason: Backend OAuth is post-MVP; frontend buttons deferred to match backend availability
- [ ] **[BACKLOG-004]** `Password reset flow UI` · reason: Admin can reset manually during MVP; self-serve reset is post-MVP
- [ ] **[BACKLOG-005]** `User profile/settings page` · reason: Read-only profile sufficient for MVP; profile editing is a day-2 feature
- [ ] **[BACKLOG-006]** `Responsive mobile layout polish` · reason: Desktop-first is sufficient for MVP with a small trusted user base; mobile optimisation is a fast-follow (ARCHITECTURE.md §3.1)
- [ ] **[BACKLOG-007]** `Storage usage indicator in header` · reason: Useful UX but not blocking — quota error messages communicate this for MVP

---

## 📊 Capacity Summary

| Sprint | Tasks | Est. Hours | Capacity | Status |
|---|---|---|---|---|
| Sprint 1 | 6 tasks | 28h | 32h | 🟢 OK |
| Sprint 2 | 5 tasks | 28h | 32h | 🟢 OK |

---

## 🔗 Cross-Repo Dependencies

| This Task | Depends On | Repo |
|---|---|---|
| S1-003 (API client) | photos_backend S1-001, S1-003 (auth endpoints serving) | photos_backend |
| S1-005 (Register/Login) | photos_backend S1-003 (auth endpoints serving) | photos_backend |
| S2-001 (Upload) | photos_backend S2-003 (upload endpoint serving) | photos_backend |
| S2-002 (Media grid) | photos_backend S2-004 (media listing endpoints) | photos_backend |
| S2-004 (Albums) | photos_backend S2-005 (album endpoints) | photos_backend |
| S2-005 (Sharing) | photos_backend S2-006 (share endpoints) | photos_backend |
| S1-001 (CI) | photos_infra S1-005 (frontend CI workflow added) | photos_infra |
