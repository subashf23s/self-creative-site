# Accessibility (WCAG 2.2 AA)

Accessibility, SEO and INP overlap: semantic HTML helps all three.

## Contents
1. Structure and semantics
2. Keyboard and focus
3. Forms
4. Colour, contrast, motion, zoom
5. Dynamic content and live regions
6. Images and media
7. Navigation between pages
8. Testing

## 1. Structure and semantics

- `<html lang>`, one `<h1>` per page, ordered headings, landmarks: `<header>`, `<nav aria-label>`, `<main id="main">`, `<footer>`. Label repeated landmarks (two navs).
- Use the right element: `<button>` for actions, `<a>`/`next/link` for navigation. A `<div onClick>` is not focusable and has no role.
- Lists for lists, `<table>` with `<th scope>` for tabular data, `<time dateTime>` for dates.
- Link text makes sense out of context ("Read the pricing guide", not "Click here").

## 2. Keyboard and focus

- Skip link as the first focusable element (starter `SkipLink`); target `<main id="main" tabIndex={-1}>`.
- Never `outline-none` without a replacement; global `:focus-visible` outline with 3:1 contrast against its background.
- Tab order follows visual order; do not use positive `tabindex`.
- Dialogs: prefer the native `<dialog>` with `showModal()` (traps focus, Esc closes, restores focus). Popovers: the `popover` attribute. Custom widgets follow the WAI-ARIA Authoring Practices, or use a library such as Radix/React Aria.
- Touch targets at least 24x24 CSS px (WCAG 2.2), aim for 44.

## 3. Forms

- Every control has a visible `<label htmlFor>` (or `sr-only` when the design shows placeholder-only, but a placeholder is not a label).
- `autoComplete` tokens (`email`, `current-password`, `new-password`, `one-time-code`) help users and password managers.
- Errors: text next to the field, linked with `aria-describedby`, `aria-invalid="true"`, not colour alone; a summary region with `role="alert"` for form-level failures.
- Mark required fields with `required` and say so in text. Do not disable the submit button for validation; disable only while pending.

## 4. Colour, contrast, motion, zoom

- Text 4.5:1 (3:1 for 18px bold/24px+), UI components and focus rings 3:1. Check both light and dark tokens in `globals.css`.
- Do not convey meaning by colour alone.
- Honour `prefers-reduced-motion` (global rule in starter; also `motion-reduce:` utilities). No autoplay motion over 5 s without a control.
- Never block zoom: no `maximumScale`/`userScalable=no`. Layout must work at 320 px width and 200 % zoom without horizontal scroll (reflow).
- Text sizes in `rem`; respect user font settings.

## 5. Dynamic content and live regions

- Streamed Suspense content is not announced by default. Loading regions: `role="status"` with `sr-only` text; the resolved content does not need a second announcement.
- Result messages after an action: `aria-live="polite"` region that exists in the DOM *before* the message changes. Errors needing attention: `role="alert"`.
- Do not steal focus unexpectedly. After a client-side route change, Next moves focus to the new page's top and announces the title via the route announcer, so keep each page's `<title>`/`<h1>` meaningful.

## 6. Images and media

`alt` describes purpose; decorative images `alt=""`. Icons-only buttons need `aria-label`. Video: captions and no autoplay with sound. Provide transcripts for audio.

## 7. Navigation between pages

`next/link` keeps focus and announcements working; `aria-current="page"` on the active nav link. Avoid opening new tabs without warning (`target="_blank"` needs `rel="noopener"` and visible indication).

## 8. Testing

- Keyboard-only walkthrough of every flow. 
- Screen reader smoke test (VoiceOver/NVDA) on login and a form with errors.
- `eslint-plugin-jsx-a11y` (included in `eslint-config-next`), axe DevTools or `@axe-core/playwright` in CI, Lighthouse accessibility score as a floor not a proof.
