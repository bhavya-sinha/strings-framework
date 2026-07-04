# strings-framework

A monorepo POC for experimenting with i18n / strings-framework patterns. Built with pnpm workspaces, Nx, Vite, Vitest, and Tailwind.

## Structure

```
apps/
  dashboard/   # default dev app
  settings/
  reports/
packages/
  framework/        # shared React context, hooks, types
  ui-kit/           # shared UI components + Tailwind preset
  strings/          # @poc/strings — i18n framework + CLI
  strings-common/   # @poc/strings-common — shared copy (common namespace)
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

2. **Generate string bundles** (runs automatically on `dev`/`build`, or run manually):

```bash
pnpm strings:gen
```

3. **Start the dashboard app** (default dev target):

```bash
pnpm dev
```

4. **Open the app** in your browser at [http://localhost:5173](http://localhost:5173).

   Vite prints the exact URL in the terminal. If port 5173 is already in use, Vite picks the next available port (e.g. 5174).

Nx builds shared packages (`framework`, `ui-kit`, `strings`) automatically before starting the app.

## Running other apps

The root `pnpm dev` script starts the dashboard. To run a different app:

```bash
pnpm nx run @poc/settings:dev
pnpm nx run @poc/reports:dev
```

## Commands

```bash
pnpm install
pnpm dev              # generate strings + start dashboard (Vite)
pnpm build            # generate strings + build all packages and apps
pnpm test             # run vitest across apps
pnpm lint             # eslint across workspace
pnpm typecheck        # tsc across workspace
pnpm strings:gen      # compile YAML → JSON + types
pnpm strings:lint     # duplicate/coverage/staleness checks
pnpm strings:status   # string catalog report
```

## Strings & localization

Each app owns co-located YAML under `src/strings/<lng>/<app>.yaml`. The CLI compiles to JSON and generates typed keys. Apps use:

```tsx
import { useStrings, String } from '@poc/strings'

const { getString } = useStrings()
getString('dashboard.title')
<String stringID="common.buttons.save" />
```

See [docs/strings.md](docs/strings.md) for full workflows (add a string, promote to common, add a language, onboard a new app).
