# Code style

## General

- Use TypeScript with strict checking. Avoid `any`, implicit unsafe casts and unnecessary abstractions.
- Keep files focused. Extract a component when it has an independent responsibility or is reused.
- Prefer explicit, readable names over abbreviations. Components use PascalCase; functions and variables use camelCase; CSS module files use `Component.module.css`.
- Use named exports. Keep imports at the top, type imports explicit, and avoid barrel files unless they provide a clear boundary.
- Keep data separate from UI. Use the shared request contract for both client and server.
- Do not add dependencies without a concrete reason.

## React and CSS

- Functional components and hooks. Keep local state near its owner; use context only for cross-page UI state.
- No inline styles, CSS-in-JS or raw HTML injection. Component-specific styles live in CSS Modules; shared tokens and resets are in `src/styles/global.css`.
- Use semantic HTML, native interactive elements, visible keyboard focus and associated field labels.
- Match the approved design. Reuse existing spacing, typography and color tokens.
- Avoid redundant wrappers and duplicated components.

## Comments and commits

- Avoid comments unless the intent cannot be expressed clearly in code. Comments must explain **why**, not repeat what the implementation does.
- Code comments and commit messages must be in English.
- Use concise commit messages such as `fix: validate request attachments` or `feat: add product section`.
- Commit under your own Git identity. Never add generated attribution to commit messages or source files.

## Testing and safety

- Never trust incoming user data on the server.
- Validate and bound uploads; keep private data outside the public directory.
- Never commit secrets, actual requests, uploaded documents or local build products.
- Test important contracts, authorization boundaries, user-visible failure behavior and production routing. Prefer a few deterministic assertions over snapshots or tests that merely duplicate implementation.
- Run `npm run quality` before every merge. Use Prettier for formatting and ESLint for code quality; do not disable checks to make the gate pass.
