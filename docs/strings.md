# Strings Framework

This repo uses a co-located YAML strings pipeline powered by `@poc/strings`. All three apps run on **webpack** and import YAML directly via `yaml-loader` (native HMR, no runtime JSON). The generator can still emit JSON for a Vite app, but no app uses that path today. `pnpm dev` is the webpack path; `pnpm dev:vite` is a secondary standalone path parked as a known gap (Vite has no YAML importer yet).

## Packages

- `@poc/strings` — framework (i18next singleton, `useStrings`, `<String>`, CLI)
- `@poc/strings-common` — shared `common` namespace (buttons, nav, labels)

## Add a string

1. Edit your app's YAML: `apps/<app>/src/strings/en/<app>.yaml`
2. Under `pnpm dev`, a **value** edit hot-reloads natively (webpack imports YAML directly). Adding/renaming a **key** auto-refreshes the typed `string-keys.ts` on the next rebuild via `GenerateStringTypesPlugin` — no manual `pnpm strings:gen` needed for keys either. (`strings:gen` is still needed when namespaces/apps change, since it regenerates `app-i18n.ts`.)
3. Use it:

```tsx
const { getString } = useStrings()
getString('dashboard.todos.title')
<String stringID="common.buttons.save" />
```

Only the owning app is affected by the change.

## Use a shared string

```tsx
getString('common.nav.home')
getString('common.buttons.add')
getString('common.labels.appRunning', { app: appName })
```

## Promote to common

1. Move the key into `packages/strings-common/strings/en/common.yaml`
2. Remove duplicates from app YAML files
3. Update call sites to `common.*` keys
4. Run `pnpm strings:gen && pnpm strings:lint`

## Add a new language

1. Create `apps/<app>/src/strings/<lng>/<app>.yaml` (partial translations OK)
2. Optionally add `packages/strings-common/strings/<lng>/common.yaml`
3. Run `pnpm strings:gen`
4. Switch locale via Settings app (persisted in `localStorage` as `i18nextLng`)

Missing keys fall back to English via `fallbackLng: ['en']`.

## Onboard a new app

1. Add `@poc/strings` and `@poc/strings-common` as `workspace:*` deps
2. Add an `apps/<app>/webpack.config.cjs` (mirror an existing app; it makes the app a webpack-YAML app) with the `yaml-loader` rule and the `@poc/strings-common` alias
3. Create `apps/<app>/src/strings/en/<app>.yaml`
4. Run `pnpm strings:gen` to generate `app-i18n.ts` (YAML variant) + typed `string-keys.ts` (no runtime JSON for webpack apps)
5. In `main.tsx`:

```tsx
import './strings/app-i18n'
import { StringsProvider } from '@poc/strings'

render(
  <StringsProvider>
    <App />
  </StringsProvider>,
  root
)
```

## CLI commands

```bash
pnpm strings:gen      # generate app-i18n.ts + typed string-keys.ts (JSON only for a Vite app)
pnpm strings:lint     # duplicates, coverage, orphan keys; use --ci in CI
pnpm strings:status   # searchable catalog + per-language coverage
pnpm strings:watch    # optional: re-validate + refresh types on YAML change (not part of `pnpm dev`)
```

During `pnpm dev`/build the webpack `GenerateStringTypesPlugin` regenerates each app's `string-keys.ts` automatically (diff-guarded), so you rarely need `strings:watch`. Values hot-reload via `yaml-loader`.

## Plurals

Use i18next suffix convention in YAML:

```yaml
todos:
  count_one: '{{count}} item'
  count_other: '{{count}} items'
```

Call with: `getString('dashboard.todos.count', { count: n })`

## Governance

- Apps must not import another app's strings (only `@poc/strings` + `@poc/strings-common`)
- `strings.allowlist.json` records intentional duplicate values
- Webpack apps commit only the typed `string-keys.ts` (no runtime JSON); a Vite app would also commit generated JSON. CI runs `strings:lint --ci` to catch stale output (the stale check skips webpack apps)

## Deferred (not in POC)

- Module Federation shared singleton wiring
- Un-parking the Vite standalone path (add `@rollup/plugin-yaml` to each `vite.config.ts`)
- Design-system TranslationProvider bridge
- RTL, ICU MessageFormat, external TMS integration
