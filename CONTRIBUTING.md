# Contributing

This is the website for Fine Furniture, Debre Markos. It is a small, dependency-free
codebase, so the rules are short.

## Before you open a pull request

```bash
npm ci
npm run build
npm test
```

`npm run build` regenerates the committed bundles (`public/assets/js/site.min.js`,
`public/assets/css/site.min.css`) and the asset hashes in `public/index.html`.
`npm test` runs the production checks in `tools/check.mjs` and the unit tests in
`tests/`. CI runs the same commands and fails if the committed build output is stale.

## Code style

- Plain ES modules. No framework and no runtime dependencies.
- Keep functions small and give them names that say what they do.
- Comments explain **why** a decision was made, not what the line does.
- Every SQL value is bound. Never build SQL from request data.
- Validate input at the edge (`src/validate.js`) before it reaches the database.
- The client scripts in `public/assets/js/` are concatenated in the order listed in
  `tools/build.mjs`; add a new file to that list.

## Commit messages

Write the subject in the imperative mood and say what changed and why:

```text
Add rate limit to the password-reset endpoint

Three reset links per address per hour, so the endpoint cannot be used to
send unlimited email to one inbox.
```

Avoid messages like `update`, `fix` or `final`.

## Data and prices

Only pieces whose price the shop has given are published. A price is never
estimated and never copied from another piece. To publish a piece, add its real
price to `PRICES` in `src/showcase.js`, run `npm run build`, then `npm test`.
