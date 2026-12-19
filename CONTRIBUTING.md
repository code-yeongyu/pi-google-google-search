# Contributing to pi-google-google-search

Keep changes small, targeted, and tested.

Use Node.js 22.19+ and Bun 1.5.0, as in CI. Keep both `package-lock.json` and `bun.lock` in sync with dependency changes. Before opening a PR:

```bash
npm ci
npm run check
npm test
npm pack --dry-run --ignore-scripts
```

`check` runs TypeScript 7.1.2, Bun's built-in type-aware lint and format checks, and the policy fixtures in `test/lint-policy.ts`. Use `npm run lint:fix` for automatic fixes. The `.oxlintrc.json` and `.oxfmtrc.json` files configure Bun directly; no separate lint or format packages are needed.

The package ships `src/index.ts` directly through `pi.extensions`. Check that the pack listing contains that entry point, the manifest, README, changelog, license and notice only. CI checks the tarball contents with a dry run; it does not publish a release.

If behavior changes, update `README.md`, `CHANGELOG.md`, and tests.

Tests follow `#given X #when Y #then Z` naming with `// given / // when / // then` body comments.

Do not use `any`, `@ts-ignore`, or `@ts-expect-error`. Validate and narrow unknown data at boundaries.
