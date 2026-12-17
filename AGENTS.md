# Repository conventions

## Structure and boundaries
- Python desktop host lives in `apps/desktop/boneflow`; React UI in `apps/editor/src`.
- Framework independent domain math and project validation live in `packages/engine/src`. It must not import React, Pixi, Qt, or filesystem APIs.
- Pixi integration lives in `packages/renderer-pixi/src`; only it draws the editor viewport.
- Python owns native dialogs and file I/O. QWebChannel carries validated JSON requests; Python must not update poses per frame.
- Do not start AI or mesh deformation before the rigid attachment animation/export flow is stable.

## Conventions
- TypeScript strict, camelCase values/PascalCase types; Python snake_case, Ruff formatted.
- Preserve docs and document contract changes. Never silently discard unknown project fields.
- Keep user artwork and secrets out of Git. Project format supports PNG parts, rigid attachments, and basic animation clips.

## Development commands
- `pnpm install --frozen-lockfile` then `python3.15 -m venv .venv && source .venv/bin/activate && pip install -e . ruff pytest`
- `BONEFLOW_DEV_URL=http://127.0.0.1:5173 PYTHONPATH=apps/desktop python -m boneflow.main` starts Vite automatically when absent and opens desktop; `pnpm dev` may also be started separately.
- `pnpm build`, `pnpm lint`, `pnpm typecheck`, `pnpm test`; Python lint: `ruff check .`.
- Run desktop from a graphical session; Qt WebEngine may need platform graphics setup.

## Validation criteria
- Domain tests cover matrix composition/inversion, FK, cycles, and persistence/schema rejection.
- UI/bridge changes require typecheck/lint/build. Exercise real QWebChannel and native dialogs in desktop smoke when possible.
- Clearly distinguish executed automated checks from manual platform checks. Do not claim cross-platform validation from one host.
