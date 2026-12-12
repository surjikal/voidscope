# Repository Guidelines

## General Guidelines

- Always pin exact package versions.
- Don't patch symptoms, fix the root cause.
- Code should be self-explanatory:
  - Write clear, descriptive variable and function names.
  - Use DRY & clean code principles.
  - Use `IIFE` to encapsulate logic for variable assignment.
  - Collapse simple single-statement guards onto one line (e.g. `if (!foo) return` instead of a multi-line block).
  - Don't write parrot comments.
  - Structure code so its intent is obvious.
  - Comments should be avoided as much as possible.
- The compiler, build, and linter are your friends — leverage them:
  - Write types that are designed to catch bugs at compile-time.
  - Do not trick the compiler by assigning fake dummy values (e.g. empty string).
- Do not swallow errors unless explicitly directed or confirmed by a human.
- Never bypass git hooks (`--no-verify`); if hooks or checks fail because dependencies are missing in a worktree, run `npm ci` first.

## Contributing

- Follow the `contributing` skill ([.agents/skills/contributing/SKILL.md](.agents/skills/contributing/SKILL.md)) for:
  - Branching, worktrees, & deployment workflow
  - Commit format (`commitlint` conventional commits)
  - Agent attribution footers for PRs and comments

## Stack & Tooling

- **Build & Runtime:** Vite + TypeScript + Three.js WebGL kaleidoscope visualizer with raw GLSL shader imports (`?raw`).
- **Deployment:** GitHub Pages via `.github/workflows/pages.yaml` on pushes to `master` (built with `base: '/voidscope/'`).
- **TypeScript:** Strictest configuration in `tsconfig.json`. Run `npm run typecheck`.
- **Linting & Formatting:** `oxlint` (`.oxlintrc.json` with `oxlint-tsgolint`), `oxfmt` (`.oxfmtrc.json`), and `stylelint` (`.stylelintrc.json`). Run `npm run lint` and `npm run lint:fix` before committing.
- **Agent Skills:** Project-local skills live in `.agents/skills/` (`contributing`, `vite`, `typescript-advanced-types`, `web-art-direction`, `threejs-fundamentals`, `threejs-shaders`, `threejs-postprocessing`, `threejs-textures`).
- **New Worktrees:** Run `npm ci` to install dependencies if `node_modules` is missing before running lint, typecheck, or build commands.
