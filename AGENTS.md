<!-- bmad:context -->
<!-- Verified 2026-11-25 against b58c793. Managed by bmad-project-context; edits inside this block are replaced on refresh. Keep anything you want preserved outside the markers. -->

## pajakkendaraan

Static clickable web prototype for Jogja Smart Service (JSS) Motor Vehicle Tax (PKB) integration across Kominfo, Samsat DIY, and Bank BPD DIY. Planned minimum prototype stack is Vite 8 + React 19 + TypeScript 7 + Tailwind CSS v4 with official ReUI (`base-nova`, Free OSS) components; app scaffold is pending execution. Master blueprint lives at `BLUEPRINT_PROTOTYPE_WEB_PKB.md`, BMad initiative specs and tickets under `_bmad-output/initiative-pkb-web-prototype/`.

## Policy

- Never expose plaintext NIK in client state, mock JSON, URLs, or Dev Inspector logs — always mask as `347101******0002` per UU PDP No. 27/2022.
- Never use `window.alert`, `window.confirm`, or `window.prompt`; use `base-nova` `AlertDialog`, `Dialog`, and `Sonner` toast.
- Never modify or override front-office component visuals ad-hoc inside `src/features/pkb/`; perform every component change through `src/components/ds/` (updating the Variant ID or adding a new `-var<n>` variant in `#/design-system`).
- Install only Free Open-Source `@reui` items without `REUI_LICENSE_KEY`; keep `BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md` and `prototype_mobile_pkb.html` untouched as reference baselines.

## Where things are

- Master handover blueprint and FE tech stack matrix: `BLUEPRINT_PROTOTYPE_WEB_PKB.md`
- Ordered implementation tasks, AI checklist, and skill mapping: `IMPLEMENTATION_TASKS_PKB_WEB.md`
- Canonical PostgreSQL 16+ database architecture & ERD (27 tables, 6 swimlanes): `docs/ERD.md`
- Domain and API integration spec: `docs/BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md`
- UX tokens and flows: `_bmad-output/initiative-pkb-web-prototype/ux-pkb-web/DESIGN.md` and `EXPERIENCE.md`
- Architecture invariants and story backlog: `_bmad-output/initiative-pkb-web-prototype/architecture-pkb-web/architecture-pkb-web.md` and `_bmad-output/initiative-pkb-web-prototype/tickets/`
- Official brand SVGs: `assets/Pemda-DIY-Emblem.svg` and `assets/Bank-BPD-DIY.svg`

## Running and verifying

- App scaffold (`package.json`) does not exist yet (greenfield TODO: run `npm run dev`, `npx tsc --noEmit`, and `npm run build` once Epic 1 Story 1 scaffolds the Vite SPA).
- Verify BMad ticket tree integrity: `uv run _bmad/method/scripts/tickets.py status _bmad-output/initiative-pkb-web-prototype`
- Lint architecture spine: `uv run .agents/skills/bmad-architecture/scripts/lint_spine.py --workspace _bmad-output/initiative-pkb-web-prototype/architecture-pkb-web`

## Conventions that differ from defaults

- UI components must call `ITaxIntegrationService` (`src/services/taxService.ts`), never import mock JSON arrays directly.
- Desktop view uses Hybrid Adaptive Layout (`max-w-5xl` 2-col grids on vehicle list/detail, `max-w-lg` centered focus on QRIS/success/e-SKKP) rather than a phone bezel frame.
- Register reusable UI variants in `src/components/ds/` using explicit `<category>-var<n>` IDs (`card-var1`, `btn-var1`, etc.) so front-office screens and `#/design-system` share one source of truth.
- `DevInspectorSheet` remains closed by default, opens only via a low-emphasis footer trigger or `Ctrl/Cmd+Shift+I`, and holds the exclusive UI buttons to open `#/erd` (`Ctrl/Cmd+Shift+E`) and `#/design-system` (`Ctrl/Cmd+Shift+D`).

## Known pitfalls

- `npx shadcn@latest add @reui/button` (or `card`, `dialog`, `alert-dialog`, `sheet`, `table`, `sonner`) returns HTTP 404 — `@reui/*` serves ReUI custom primitives (`alert`, `badge`, `frame`, `stepper`, `timeline`) and `c-*` blocks, whereas stock primitives install from standard `base-nova` names or via `registryDependencies`.
- ReUI custom primitives emit `import { cn } from "cn"`; verify `components.json` aliases and `tsconfig.json` paths rewrite `"cn"` to `@/lib/utils` before building.
- `assets/Pemda-DIY-Emblem.svg` is 1.3 MB with an embedded base64 PNG; import via static asset module rather than inline JSX duplication.

<!-- /bmad:context -->

## Mandatory Execution Rules (Outside Managed Block)

- **Mandatory AI Task Checklist (`IMPLEMENTATION_TASKS_PKB_WEB.md`)**: Every time you finish executing and verifying a task from `IMPLEMENTATION_TASKS_PKB_WEB.md`, you **MUST** immediately check off its `Checklist AI` column (`[ ]` → `[x]`) in `IMPLEMENTATION_TASKS_PKB_WEB.md` before moving to the next task or ending your response. Never mark `[x]` for unverified or partial work.
- **Pre-Design-Token ERD Gate (`#/erd` & `#/erd/data`)**: Execute Story `1.5` (`T-1.3`: `ErdCanvasPage.tsx` + `ErdDataViewerPage.tsx` + `erdDdlParser.ts` + `src/data/erdSampleData.ts` sourced directly from `docs/ERD.md?raw`) right after Story `1.1` scaffold (`T-1.1` + `T-1.2`) and **before** Story `1.2` Design Tokens (`T-1.4`) or DTO/front-office UI implementation, so backend schema alignment is locked first.
- **Zero-Hallucination & Single-Source ERD**: Never duplicate Mermaid entity definitions manually in TSX; `ErdCanvasPage.tsx` must import `docs/ERD.md?raw` and match its 27 tables, 6 swimlanes, and masked-NIK (`347101******0002`) conventions.
