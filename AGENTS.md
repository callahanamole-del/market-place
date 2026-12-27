# market-place

## Next.js Architecture

Use the Next.js App Router with a feature-based structure. Keep routing, shared UI, feature code, and server logic in separate folders.

```text
src/
├── app/                       # Pages, layouts, and HTTP endpoints
│   ├── layout.tsx
│   ├── page.tsx
│   ├── products/
│   │   ├── page.tsx
│   │   └── [id]/page.tsx
│   └── api/
│       └── products/route.ts
├── components/                # Components shared across features
│   ├── ui/                    # Button, Input, Modal
│   └── layout/                # Header, Footer, Sidebar
├── features/
│   ├── products/
│   │   ├── components/        # ProductCard, ProductFilters
│   │   ├── hooks/
│   │   ├── schemas.ts         # Input validation
│   │   └── types.ts
│   ├── cart/
│   └── auth/
├── server/                    # Server-only business and data logic
│   ├── services/
│   │   └── products.ts
│   └── db/
│       └── client.ts
├── lib/                       # Shared utilities and integrations
├── hooks/                     # Hooks shared across features
└── styles/
    └── globals.css
public/                        # Static images, fonts, and icons
```

- Keep pages and API handlers thin: handle routing, input validation, and responses there; put business logic in server services.
- Keep HTTP API endpoints under `src/app/api/` and UI components in their respective component folders.
- Keep feature-specific components, hooks, schemas, and types inside their feature. Promote code to shared folders when multiple features need it.
- Keep database access and secrets in `src/server/`. Mark server-only modules with `import 'server-only'`.
- Server Components should call server services directly when appropriate, without making HTTP requests to the application's own API.
- Use Client Components only where browser APIs, event handlers, or client state are needed.
- Shared code must not depend on feature-specific code. Avoid circular dependencies between features.
- Create folders as needed; do not generate empty scaffolding for every feature.

## Color Palette

Use this project palette consistently through shared theme tokens or CSS variables:

| Color | Suggested role |
| --- | --- |
| `#321E48` | Primary brand, headings, dark surfaces |
| `#43637E` | Secondary brand and supporting UI |
| `#65DCD5` | Accent and interactive highlights |
| `#D9FFF4` | Light backgrounds and soft surfaces |

Check text and interactive-state contrast. Use accessible foreground/background combinations and keep color values centralized rather than repeating hex values throughout components.

## Graphify

This project uses Graphify for codebase understanding and dependency analysis. Use its available graph and tooling to understand relationships and assess the impact of architectural changes. Keep generated graph data current using the project's configured Graphify workflow; do not invent commands or manually edit generated graph artifacts.

## 🚨 CRITICAL: Before ANY Task

**STOP and check these first:**

1. **Discover context** → Use `board` tool to see project state
2. **Search for related work** → Use `search` tool before creating new specs
3. **Never create files manually** → Always use `create` tool for new specs

> **Why?** Skipping discovery creates duplicate work. Manual file creation breaks LeanSpec tooling.

## 🔧 Managing Specs

### MCP Tools (Preferred) with CLI Fallback

| Action         | MCP Tool   | CLI Fallback                                   |
| -------------- | ---------- | ---------------------------------------------- |
| Project status | `board`    | `lean-spec board`                              |
| List specs     | `list`     | `lean-spec list`                               |
| Search specs   | `search`   | `lean-spec search "query"`                     |
| View spec      | `view`     | `lean-spec view <spec>`                        |
| Create spec    | `create`   | `lean-spec create <name>`                      |
| Update spec    | `update`   | `lean-spec update <spec> --status <status>`    |
| Link specs     | `link`     | `lean-spec link <spec> --depends-on <other>`   |
| Unlink specs   | `unlink`   | `lean-spec unlink <spec> --depends-on <other>` |
| Dependencies   | `deps`     | `lean-spec deps <spec>`                        |
| Token count    | `tokens`   | `lean-spec tokens <spec>`                      |
| Validate specs | `validate` | `lean-spec validate`                           |

## ⚠️ Core Rules

| Rule                                | Details                                                                                                               |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **NEVER edit frontmatter manually** | Use `update`, `link`, `unlink` for: `status`, `priority`, `tags`, `assignee`, `transitions`, timestamps, `depends_on` |
| **ALWAYS link spec references**     | Content mentions another spec → `lean-spec link <spec> --depends-on <other>`                                          |
| **Track status transitions**        | `planned` → `in-progress` (before coding) → `complete` (after done)                                                   |
| **Keep specs current**              | Document progress, decisions, and learnings as work happens. Obsolete specs mislead both humans and AI                |
| **No nested code blocks**           | Use indentation instead                                                                                               |

### 🚫 Common Mistakes

| ❌ Don't                             | ✅ Do Instead                                |
| ----------------------------------- | ------------------------------------------- |
| Create spec files manually          | Use `create` tool                           |
| Skip discovery                      | Run `board` and `search` first              |
| Leave status as "planned"           | Update to `in-progress` before coding       |
| Edit frontmatter manually           | Use `update` tool                           |
| Complete spec without documentation | Document progress, prompts, learnings first |

## 📋 SDD Workflow

```
BEFORE: board → search → check existing specs
DURING: update status to in-progress → code → document decisions → link dependencies
AFTER:  document completion → update status to complete
```

**Status tracks implementation, NOT spec writing.**

## Spec Dependencies

Use `depends_on` to express blocking relationships between specs:
- **`depends_on`** = True blocker, work order matters, directional (A depends on B)

Link dependencies when one spec builds on another:
```bash
lean-spec link <spec> --depends-on <other-spec>
```

## When to Use Specs

| ✅ Write spec        | ❌ Skip spec                |
| ------------------- | -------------------------- |
| Multi-part features | Bug fixes                  |
| Breaking changes    | Trivial changes            |
| Design decisions    | Self-explanatory refactors |

## Token Thresholds

| Tokens      | Status               |
| ----------- | -------------------- |
| <2,000      | ✅ Optimal            |
| 2,000-3,500 | ✅ Good               |
| 3,500-5,000 | ⚠️ Consider splitting |
| >5,000      | 🔴 Must split         |

## Quality Validation

Before completing work, validate spec quality:
```bash
lean-spec validate              # Check structure and quality
lean-spec validate --check-deps # Verify dependency alignment
```

Validation checks:
- Missing required sections
- Excessive length (>400 lines)
- Content/frontmatter dependency misalignment
- Invalid frontmatter fields

## First Principles (Priority Order)

1. **Context Economy** - <2,000 tokens optimal, >3,500 needs splitting
2. **Signal-to-Noise** - Every word must inform a decision
3. **Intent Over Implementation** - Capture why, let how emerge
4. **Bridge the Gap** - Both human and AI must understand
5. **Progressive Disclosure** - Add complexity only when pain is felt

---

**Remember:** LeanSpec tracks what you're building. Keep specs in sync with your work!
