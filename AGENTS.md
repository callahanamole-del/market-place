# market-place

## Product Design Direction: Editorial & Luxury

The website's visual direction is **Editorial & Luxury**. Treat this as the product-wide design north star for every customer-facing page, component, and responsive state. The result should feel like a carefully art-directed premium marketplace: confident, curated, tactile, highly legible, and easy to shop—not a generic SaaS dashboard or a prebuilt e-commerce template.

### Design references and required skills

Use these two skill sources when planning, implementing, or reviewing frontend UI:

- **Anthropic — frontend-design:** https://github.com/anthropics/skills/tree/main/skills/frontend-design
  - Read `skills/frontend-design/SKILL.md` and follow its design-lead approach: understand the product and audience, commit to a distinct visual direction, plan before coding, critique the plan against the brief, then implement.
  - Use subject-specific choices, purposeful typography and layout, restrained motion, useful copy, and a final visual critique. Avoid generic AI-generated patterns.
- **UI UX Pro Max:** https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
  - Use its design-system generator and searchable guidance for style, color, typography, UX, icons, and the actual framework/stack used by this project.
  - For this project, infer the stack from the repository (currently Next.js) and use the matching stack guidance. Generate or consult a coherent design system before broad UI work; use focused domain searches for component-level decisions.
  - Follow its pre-delivery checks for contrast, keyboard focus, interaction states, responsive layouts, and reduced motion. If the skill is not installed in the agent environment, consult its repository documentation and ask before installing tools or dependencies; do not pretend its scripts are available locally.

These skills are complementary: use frontend-design to establish a distinctive art direction and critique, and UI UX Pro Max to support the decisions with a systematic design system and implementation-specific UX guidance. The explicit **Editorial & Luxury** direction in this file takes precedence over generic examples or defaults from either skill.

### Visual principles

- **Editorial composition:** Use intentional asymmetry, strong grid alignment, generous whitespace, considered negative space, and varied image/text proportions. Let product photography and editorial storytelling lead.
- **Luxury through restraint:** Prefer precise spacing, fine separators, quiet surfaces, subtle texture, carefully chosen details, and confident typography. Avoid excessive decoration, gradients, glassmorphism, oversized rounded cards, and layers of shadows.
- **Clear shopping hierarchy:** Make product discovery, category navigation, price, availability, product details, and primary actions immediately understandable. Visual refinement must never reduce usability or purchase clarity.
- **Real content first:** Use the marketplace's actual product data and available imagery. Do not fill the interface with invented reviews, fake ratings, fabricated scarcity, or generic placeholder copy.
- **One signature moment per page:** Choose one memorable editorial element—such as a considered hero composition, a strong typographic treatment, or a curated campaign layout—and keep supporting UI disciplined.
- **Consistent, not repetitive:** Build a coherent system, but do not force every section into identical cards or every page into the same hero template.

### Color system

Use these centralized design tokens as the starting palette. Adjust only when a documented product or accessibility need justifies it:

| Token | Color | Role |
| --- | --- | --- |
| Ink | `#211C18` | Primary text, strong headings, dark surfaces |
| Porcelain | `#F7F4EE` | Main warm neutral background |
| Paper | `#FFFEFB` | Elevated/light content surfaces |
| Oxblood | `#6E2738` | Restrained brand accent and key emphasis |
| Antique Brass | `#A68A55` | Small premium details; never use for low-contrast body text |
| Stone | `#B8AA98` | Borders, muted surfaces, secondary visual structure |

- Define tokens centrally using the project's theme/CSS variables; do not scatter raw hex values across components.
- Keep body text and interactive controls at accessible contrast. Do not use Antique Brass or Stone as small text on Porcelain/Paper unless the measured contrast passes.
- Use accent colors sparingly. Avoid default purple/pink gradients, neon accents, and decorative gradient backgrounds.

### Typography

- Use a distinctive editorial display face for large headlines and a highly legible companion sans-serif for body copy, navigation, product metadata, and controls.
- Prefer fonts already supplied in the repository's `fonts/` directory when suitable; inspect available font files and licenses before adding external fonts.
- Establish a deliberate type scale, clear weight hierarchy, readable line lengths, and generous line-height for editorial text.
- Use sentence case for interface labels. Avoid indiscriminate uppercase eyebrow labels, excessive letter spacing, and styling a single word in a headline merely for decoration.
- Ensure Persian/RTL and Latin text both render correctly when those locales are supported; use appropriate local font files and direction-aware layouts.

### Layout, imagery, and components

- Build page layouts from a consistent responsive grid, with editorial variation in column widths, image ratios, and section composition.
- Use the existing banner assets in `data/banners/` where relevant; prefer project-owned product and campaign imagery over unrelated stock imagery. Preserve image aspect ratios and use deliberate crops.
- Product listings should prioritize clear photography, product name, price, useful attributes, and an obvious route to details. Avoid making every product feel like an identical elevated card.
- Use borders, dividers, and background changes to express grouping and hierarchy—not as decoration on every element.
- Reserve rounded corners for cases where they improve usability or fit the asset; do not apply one large radius uniformly to the entire interface.
- Keep navigation, search, filters, cart, account actions, and checkout patterns predictable and accessible.
- Keep iconography consistent; use the project's icon system or a maintained SVG icon library. Do not use emoji as interface icons.

### Motion and interaction

- Use motion sparingly and purposefully. A single coordinated page-level reveal or a meaningful transition is preferable to animating every section and card.
- Respect `prefers-reduced-motion`; never make essential information depend on animation.
- Provide clear hover, active, focus-visible, disabled, loading, success, and error states.
- Make the result of every action understandable. Button labels should describe the action, and confirmation messages should use the same terminology.
- All interactive elements must work with keyboard navigation and have accessible names and visible focus indicators.

### Responsive and accessibility requirements

- Design mobile-first and verify layouts at approximately 375px, 768px, 1024px, and 1440px.
- Preserve the editorial hierarchy on small screens without horizontal overflow, clipped labels, or tiny controls. Recompose columns and imagery instead of simply shrinking desktop layouts.
- Meet WCAG AA contrast expectations for text and controls; use at least 4.5:1 for normal text and 3:1 for large text and relevant UI boundaries.
- Support keyboard-only use, semantic landmarks/headings, descriptive form labels, useful alt text, and accessible validation/error messaging.
- For RTL locales, use logical CSS properties (`margin-inline`, `padding-inline`, `inset-inline`, etc.) and verify navigation, grids, icons, breadcrumbs, and motion direction rather than relying on a global text-align change.

### Frontend design workflow

Before substantial UI work:

1. Inspect the existing page, shared components, styles, assets, fonts, product data, and supported locales.
2. Read and apply the Anthropic frontend-design skill and UI UX Pro Max guidance described above.
3. Define a compact page/design plan: palette tokens, typography roles, grid/layout, imagery, signature element, and interaction behavior.
4. Check the plan against the Editorial & Luxury direction. Remove choices that look like generic template defaults or do not serve marketplace tasks.
5. Implement in reusable components and shared tokens; preserve existing functionality and data contracts.
6. Review the rendered result at desktop and mobile sizes. If screenshot/browser review is available, use it; otherwise inspect the implementation and run the project's available checks.
7. Fix visual, responsive, accessibility, and interaction issues before considering the work complete.

Do not change application behavior, authentication, authorization, cart logic, product data contracts, or API behavior merely to achieve a visual effect.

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
| Leave status as "planned"           | Update to "in-progress" before coding       |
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

**Remember:** LeanSpec tracks what you're building. Keep specs in sync with the work!
