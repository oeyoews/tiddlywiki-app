# AGENTS.md

## Project

Electron desktop shell for TiddlyWiki: local wiki server, wiki folder management, tray/menubar, import/build/GitHub deploy, auto-update.

- **pnpm** only (`pnpm-lock.yaml`; `tw5-typed` patched in `patches/`)
- Node `>=18` (Volta: `22.17.0`)
- Electron + Vite (`vite-plugin-electron`) + TypeScript + TiddlyWiki + i18next
- Package is `"type": "commonjs"`; some files mix `require` / `import` (e.g. `src/utils/config.js`)

## Where to change what

| Task | Start here |
| --- | --- |
| App startup / window / protocol | `src/main/index.ts` |
| IPC channels | `src/main/ipc.ts` ↔ `src/preload/index.ts` ↔ callers in `src/renderer/` / injected scripts |
| Menubar / tray | `src/utils/menubar/`, `src/utils/createTray.ts` |
| Wiki init / server / build args | `src/utils/wiki/`, `src/utils/index.ts`, `src/utils/tiddlywiki.ts` |
| Persisted settings | `src/utils/config.js` (`electron-conf`; defaults include `wikiPath`, `defaultPort`, `github.token`) |
| User-visible strings | `src/locales/en-US/translation.json` **and** `src/locales/zh-CN/translation.json` via `src/i18n/` |
| Shared types | `@types/` |
| Packaging | `electron-builder.ts`, `scripts/minify-tw.js` |

Alias: `@/*` → `src/*`.

## Commands

```bash
pnpm install
pnpm run dev       # Vite + Electron
pnpm run preview   # build then `electron .`
pnpm run build     # vite + electron-builder
pnpm run release   # build + minify TW + electron-builder
pnpm test          # Playwright (`test/electron.test.ts`)
```

## Rules for agents

- Respect process boundaries: Node/Electron APIs reach the wiki page only via preload/IPC.
- Change IPC surface in the same PR: main handler + preload + renderer/inject callers.
- Prefer existing helpers in `src/utils/` over new abstractions.
- i18n: every new string needs both locale files.
- Do not edit generated/output trees: `dist/`, `release/`, `node_modules/`.
- Do not commit secrets (GitHub token lives in conf), local wiki data, or bump patched deps without updating `patches/`.
- Match local style (including Chinese comments where already used); no drive-by refactors or unsolicited docs.
