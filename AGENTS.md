# AGENTS.md

## Project

TiddlyWiki App is an Electron desktop shell around TiddlyWiki. It runs a local wiki server, manages wiki folders, tray/menubar UX, import/build/deploy flows, and auto-updates.

- Package manager: **pnpm** (see `pnpm-lock.yaml`; `tw5-typed` is patched under `patches/`)
- Node: `>=18` (Volta pins `22.17.0`)
- Stack: Electron + Vite (`vite-plugin-electron`) + TypeScript + TiddlyWiki + i18next

## Layout

| Path | Role |
| --- | --- |
| `src/main/` | Electron main process (`index.ts`, IPC) |
| `src/preload/` | Preload bridge |
| `src/renderer/` | Renderer-side injection / wiki UI hooks |
| `src/utils/` | Shared helpers (wiki server, menubar, tray, updater, dialogs, GitHub saver, etc.) |
| `src/modules/` | Feature modules (e.g. markdown importer) |
| `src/i18n/` + `src/locales/` | i18n setup and `en-US` / `zh-CN` translations |
| `@types/` | Shared TypeScript declarations |
| `scripts/` | Build/release helpers (minify TW, locales, icons) |
| `test/` | Playwright Electron tests |
| `public/` | Static assets shipped with the app |
| `electron-builder.ts` | Packaging / release config |

Path alias: `@/*` → `src/*` (Vite + `tsconfig.json`).

## Commands

```bash
pnpm install
pnpm run dev          # Vite + Electron
pnpm run preview      # build then run electron .
pnpm run build        # vite build + electron-builder
pnpm run release      # build + minify TW + electron-builder
pnpm test             # Playwright
```

Prefer `pnpm` over `npm`/`yarn` when installing or running scripts.

## Conventions

- Keep Electron process boundaries clear: main vs preload vs renderer; do not leak Node/Electron APIs into the wiki page without going through preload/IPC.
- Prefer existing utilities under `src/utils/` (`config`, `logger`, menubar helpers, wiki constants) instead of reimplementing.
- User-facing strings: add keys to both `en-US` and `zh-CN` translation files; wire via `i18next`.
- Types: extend `@types/` when introducing shared interfaces used across main/utils.
- Patches: dependency patches live in `patches/` and are declared in `package.json` → `pnpm.patchedDependencies`; update the patch if bumping the patched package.
- Stay scoped: match local style; avoid drive-by refactors, new docs, or unrelated file churn.
- Do not commit secrets, tokens, or local wiki data. Do not force-push or amend unless explicitly asked.

## Wiki / TiddlyWiki notes

- Wiki folders are normal TiddlyWiki directories (`tiddlywiki.info`, tiddlers, etc.).
- Server startup/build args live under `src/utils/wiki/`.
- Default wiki/port behavior is driven by `src/utils/config` (`electron-conf`).
- Custom protocol: `tiddlywiki://` (see main process / `importWeb`).

## Testing & release

- UI/E2E: `test/electron.test.ts` via Playwright.
- Packaging: `electron-builder.ts`; release pipeline may run `scripts/minify-tw.js`.
- When changing IPC or preload surface, update both sides and any renderer callers in the same change.
