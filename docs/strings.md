# Strings Framework

This repo uses a co-located YAML → JSON strings pipeline powered by `@poc/strings`.

## Packages

- `@poc/strings` — framework (i18next singleton, `useStrings`, `<String>`, CLI)
- `@poc/strings-common` — shared `common` namespace (buttons, nav, labels)

## Add a string

1. Edit your app's YAML: `apps/<app>/src/strings/en/<app>.yaml`
2. Run `pnpm strings:gen` (or `pnpm strings:watch` during dev)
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
2. Create `apps/<app>/src/strings/en/<app>.yaml`
3. Run `pnpm strings:gen` to generate `app-i18n.ts` and JSON bundles
4. In `main.tsx`:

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
pnpm strings:gen      # compile YAML → JSON + types + app-i18n.ts
pnpm strings:lint     # duplicates, coverage, orphan keys; use --ci in CI
pnpm strings:status   # searchable catalog + per-language coverage
pnpm strings:watch    # regenerate on YAML changes
```

## Plurals

Use i18next suffix convention in YAML:

```yaml
todos:
  count_one: '{{count}} item'
  count_other: '{{count}} items'
```

Call with: `getString('dashboard.todos.count', { count: n })`

## Governance

- Apps must not import another app's generated strings (only `@poc/strings` + `@poc/strings-common`)
- `strings.allowlist.json` records intentional duplicate values
- Generated JSON and types are committed; CI runs `strings:lint --ci` to catch stale output

## Deferred (not in POC)

- Module Federation shared singleton wiring
- Design-system TranslationProvider bridge
- RTL, ICU MessageFormat, external TMS integration
