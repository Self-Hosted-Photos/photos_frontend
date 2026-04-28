# Contributing — photos_frontend

> React + Vite user-facing frontend — UI components, routing, client state, and API integration for Pixel Vault.

---

## Branch Naming

```
<type>/<task-id>-<short-description>
```

**Examples:**
```
feat/S1-001-vite-react-scaffold
feat/S1-003-api-client-jwt-interceptor
feat/S1-004-router-protected-route
feat/S1-005-register-login-pages
feat/S2-001-upload-dropzone-progress
feat/S2-002-media-grid-infinite-scroll
feat/S2-003-timeline-view
fix/S2-002-thumbnail-aspect-ratio
chore/S1-002-design-system-css-variables
```

**Types:** `feat` | `fix` | `chore` | `docs` | `test` | `style`

---

## Commit Convention

```
feat: add Vite + React + TypeScript scaffold with ESLint (S1-001)
feat: add design system CSS variables and global styles (S1-002)
feat: implement API client with JWT auto-attach and refresh interceptor (S1-003)
feat: add React Router with ProtectedRoute and AuthContext (S1-004)
feat: build Register and Login pages with validation (S1-005)
feat: build photo upload dropzone with real-time progress (S2-001)
feat: build media library grid with infinite scroll (S2-002)
fix: correct thumbnail aspect ratio on tall images (S2-002)
test: add unit tests for apiClient refresh interceptor (S1-003)
style: align upload progress panel to bottom-right corner (S2-001)
chore: update axios to 1.8.0
chore: daily sprint update Apr-XX
```

| Prefix | When to use |
|---|---|
| `feat:` | New page, component, hook, or user-facing capability |
| `fix:` | Bug fix in UI logic, API call, or state management |
| `style:` | Visual/CSS adjustments with no logic change |
| `test:` | Adding or updating Vitest tests |
| `chore:` | Dependencies, tooling, config |
| `docs:` | Comments, README updates |

---

## Solo Dev Workflow

1. Pick next task from `TASKS.md` (honour dependency order — scaffold before components)
2. Create branch:
   ```bash
   git checkout -b feat/S2-001-upload-dropzone-progress
   ```
3. Write component / hook → test manually in browser → write Vitest unit test if applicable
4. Check types and lint:
   ```bash
   npm run type-check
   npm run lint
   ```
5. Run tests:
   ```bash
   npm test
   ```
6. Self-review in browser: test on Chrome, check mobile viewport at 375px width
7. Mark task `✅` in `TASKS.md` (move to Done section with date)
8. Commit:
   ```bash
   git add .
   git commit -m "feat: build photo upload dropzone with real-time progress (S2-001)"
   ```
9. Update `photos_infra/SPRINT.md` status row for photos_frontend
10. Push and open PR:
    ```bash
    git push origin feat/S2-001-upload-dropzone-progress
    gh pr create --title "feat: upload dropzone with progress (S2-001)" --body "Closes S2-001. Drag-drop + multi-file + real-time progress bars. Quota error handled."
    ```
11. Merge → delete branch

---

## Self-Review Checklist (before merge)

- [ ] Acceptance criteria from `TASKS.md` task verified by manual test in browser
- [ ] `npm run type-check` exits 0 — no TypeScript errors
- [ ] `npm run lint` exits 0 — no ESLint errors
- [ ] `npm test` passes — no Vitest failures
- [ ] No `console.log` debug statements left in committed code
- [ ] All interactive elements have unique, descriptive `id` attributes (required for automated browser testing)
- [ ] Error states handled and displayed (network error, API error codes like QUOTA_EXCEEDED, 401, 404)
- [ ] Loading states shown during API calls (spinner or skeleton — never blank white screen)
- [ ] Empty states handled gracefully (e.g., "No photos yet" when library is empty)
- [ ] API calls use `apiClient.ts` (not raw `fetch` or `axios`) — ensures JWT is attached and 401 refresh works
- [ ] `TASKS.md` task marked ✅ with completion date
- [ ] `photos_infra/SPRINT.md` status table updated

---

## Component Rules

- **Colocate styles**: Each component uses CSS Modules or styled with design-system CSS variables — never inline `style={{}}` for anything but truly dynamic values
- **No prop drilling beyond 2 levels**: Use Context or a store (Zustand) for shared state
- **Hooks for API calls**: Data fetching lives in `src/hooks/use*.ts` files — not inline in components
- **Pages are thin**: Page components assemble hooks and sub-components; they don't contain business logic
- **All network calls through `apiClient`**: Never call `fetch()` or `axios` directly in a component

---

## Daily Habit (2 min)

```
1. Open photos_infra/SPRINT.md
2. Update the status table row for photos_frontend
3. git add TASKS.md
4. git commit -m "chore: daily sprint update Apr-XX"
5. git push origin main
```
