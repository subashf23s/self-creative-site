# Tailwind CSS v4 in Next.js 16

## Contents
1. Setup
2. Tokens and dark mode
3. Patterns that protect Web Vitals
4. Accessibility utilities
5. v3 leftovers to remove
6. Organising components

## 1. Setup

```bash
pnpm add -D tailwindcss @tailwindcss/turbopack
```
```ts
// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
};

export default nextConfig;
```
```css
/* app/globals.css */
@import "tailwindcss";
```
Imported once in the root layout. v4 detects source files automatically (no `content` array) and is configured in CSS, not `tailwind.config.js`. Browser support floor is modern evergreen (Safari 16.4+, Chrome 111+, Firefox 128+); check it suits your audience.

## 2. Tokens and dark mode

Define raw values as CSS variables, then map them with `@theme inline` so utilities like `bg-background` and `text-muted-foreground` exist:

```css
:root { --background:#fff; --foreground:#14171f; }
@media (prefers-color-scheme: dark) { :root { --background:#0f1218; --foreground:#eceef3; } }
@theme inline { --color-background: var(--background); --color-foreground: var(--foreground); }
```
Following the system preference needs no JS and no flash. If you add a manual toggle, use `@custom-variant dark (&:where(.dark, .dark *));`, set the class with a tiny blocking inline script or a cookie read on the server, and note that reading a cookie for the class makes the layout dynamic (put it under Suspense or accept a client-side set).

Fonts: map the `next/font` variable: `--font-sans: var(--font-inter), ui-sans-serif, system-ui;`.

## 3. Patterns that protect Web Vitals

- Reserve space: fixed heights/`aspect-*` for skeletons and media.
- Animate only `transform`/`opacity` (`transition-transform`), never layout properties.
- Avoid huge arbitrary-value churn; use tokens so CSS stays small and cacheable. Tailwind output is usually 10 to 30 kB gzipped; check the CSS chunk in `next build`.
- Use `dvh` (`min-h-dvh`) rather than `vh` for full-height mobile layouts.
- `container`/max-width + `px-4` for reflow at 320 px.
- Avoid `@apply` for whole components; extract React components instead.

## 4. Accessibility utilities

`sr-only`, `not-sr-only` (skip link), `focus-visible:`, `motion-reduce:`, `forced-colors:` for high-contrast mode, `aria-invalid:` / `aria-disabled:` variants, `disabled:opacity-60`. Do not use `outline-none`; use `focus-visible:outline-2 outline-brand` when customising.

## 5. v3 leftovers to remove

| v3 | v4 |
|---|---|
| `@tailwind base; @tailwind components; @tailwind utilities;` | `@import "tailwindcss";` |
| `tailwind.config.js` `theme.extend` | `@theme { … }` in CSS |
| `bg-opacity-50` | `bg-black/50` |
| `flex-shrink-*`, `flex-grow-*` | `shrink-*`, `grow-*` |
| `shadow-sm` -> `shadow-xs` renames, `rounded-sm` -> `rounded-xs` | use new scale |
| `outline-none` (now sets `outline-style: none`) | `outline-hidden` only if you replace the focus style |
| `ring` default 3px | `ring-3` if you relied on it |
| `autoprefixer`, `postcss-import` plugins | not needed |

Run `npx @tailwindcss/upgrade` for an automated migration on an existing v3 project.

## 6. Organising components

Server Components by default; keep class strings next to the markup. For variants use `class-variance-authority` or plain objects; merge conditionals with `clsx` + `tailwind-merge` in one `cn()` helper. Sort classes with `prettier-plugin-tailwindcss`.
