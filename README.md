# strings-framework

PlatformUI-like monorepo POC for experimenting with i18n patterns. Built with pnpm workspaces, Nx, Vite, Vitest, and Tailwind.

## Structure

```
apps/
  dashboard/   # default dev app
  settings/
  reports/
packages/
  framework/   # shared React context, hooks, types
  ui-kit/      # shared UI components + Tailwind preset
```

## Prerequisites

- **Node.js 20** (see `.nvmrc`)
- **pnpm 9.5.0** (pinned in `package.json` via `packageManager`)

This repo enforces pnpm — `npm install` and `yarn install` will fail.

If you use nvm:

```bash
nvm use
```

Enable pnpm via Corepack (recommended):

```bash
corepack enable
corepack prepare pnpm@9.5.0 --activate
```

## Getting started

1. **Install dependencies** from the repo root:

```bash
pnpm install
```

2. **Start the dashboard app** (default dev target):

```bash
pnpm dev
```

3. **Open the app** in your browser at [http://localhost:5173](http://localhost:5173).

   Vite prints the exact URL in the terminal. If port 5173 is already in use, Vite picks the next available port (e.g. 5174).

Nx builds shared packages (`framework`, `ui-kit`) automatically before starting the app.

## Running other apps

The root `pnpm dev` script starts the dashboard. To run a different app:

```bash
pnpm nx run @poc/settings:dev
pnpm nx run @poc/reports:dev
```

## Commands

```bash
pnpm install
pnpm dev          # start dashboard app (Vite)
pnpm build        # build all packages and apps
pnpm test         # run vitest across apps
pnpm lint         # eslint across workspace
pnpm typecheck    # tsc across workspace
```

## i18n placeholder

Each app includes a `src/strings/` folder with `strings.json` and a typed `getString` helper (mirroring PlatformUI's pattern). This is the intended insertion point for a shared i18n framework.
