# Portfolio — UI Review

**Audited:** 2026-12-12  
**Baseline:** Abstract 6-pillar UI/UX standards (no `UI-SPEC.md` present)  
**Screenshots:** Not captured (no dev server running on `localhost:3000`, `5173`, or `8080` — code-only audit)

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 2/4 | Raw markdown backticks render verbatim; `contactModalDescription` promises a message form that does not exist; hero & about duplicate the same description. |
| 2. Visuals | 3/4 | Strong dark-first editorial aesthetic, but `bg-grid-white/[0.02]` and `grunge-text` are undefined classes and 6/8 project cards lack thumbnails. |
| 3. Color | 2/4 | Invalid `rgba(var(--primary), ...)` and `--primary-rgb` expressions fail silently; pure grayscale `--primary` leaves zero chromatic accent. |
| 4. Typography | 2/4 | `Inter` & `Syne` are loaded in layout but never wired in `globals.css`; 13 Tailwind sizes + 7 arbitrary sizes + 5 weights; sub-12px labels. |
| 5. Spacing | 3/4 | Clean `--container-spacing` token, but `roadmap.tsx` inline `marginLeft: 'auto'` misaligns mobile copy and `contact.tsx` `hover:px-8` shifts layout. |
| 6. Experience Design | 2/4 | `ProjectCard` is a non-keyboard `<div onClick>`; global `*` scrollbar hiding hurts modal UX; `direction-reverse` is undefined; no `prefers-reduced-motion`. |

**Overall: 14/24**

---

## Top Priority Fixes

1. **Make `ProjectCard` keyboard-accessible & restore modal scrollbars (Experience Design — BLOCKER)**  
   - **Impact:** Keyboard and screen-reader users cannot open any of the 8 project modals (`components/sections/projects.tsx:201-204`), and global `*` scrollbar suppression (`app/globals.css:143-155`) hides scroll affordances inside `AboutModal`, `ProjectModal`, and the mobile menu.  
   - **Fix:** Convert `ProjectCard`’s outer clickable wrapper to a semantic `<button type="button">` (or add `role="button"`, `tabIndex={0}`, and `Enter`/`Space` `onKeyDown` handler) with `aria-label={project.title}`. Scope scrollbar hiding to `html, body` instead of `*` so `[data-lenis-prevent]` modal containers retain usable scrollbars.

2. **Support inline `` `code` `` in `parseMarkdown` & fix misleading contact modal copy (Copywriting — BLOCKER)**  
   - **Impact:** Literal backticks (e.g., `` `rtl_agent` ``, `` `ESP32-S3` ``, `` `RET` ``, `` `scrcpy 5.0.1` ``) render verbatim to visitors across `AboutModal` and 5 project descriptions, and `ContactModal` tells users *"Send me a message"* when no form exists.  
   - **Fix:** Add inline backtick parsing (`` /`([^`]+)`/g `` → `<code className="font-mono text-[0.9em] px-1.5 py-0.5 rounded bg-secondary/60 border border-border/50">`) to `lib/markdown.tsx:9-34`, and update `dictionaries/en.json:40` to match the actual `mailto:` / `tel:` / social-link actions.

3. **Wire `Inter` & `Syne` font variables in `app/globals.css` (Typography — WARNING)**  
   - **Impact:** `app/[lang]/layout.tsx:14-15` and `app/not-found.tsx:8-9` load `Inter` (`--font-inter`) and `Syne` (`--font-syne`), but `app/globals.css` never maps `--font-sans` or `--font-display` inside `@theme inline`, so `font-sans` falls back to system UI fonts and `Syne` is unused.  
   - **Fix:** Add `--font-sans: var(--font-inter), ui-sans-serif, system-ui, sans-serif;` and `--font-display: var(--font-syne), sans-serif;` to `@theme inline` in `app/globals.css:47-51`, and apply `font-display` to `.title` and the hero `<h1>`.

4. **Fix broken CSS color/effect classes (`--primary-rgb`, `rgba(var(--primary), ...)`, `bg-grid-white`, `direction-reverse`) (Color / Visuals / Experience Design — WARNING)**  
   - **Impact:** Timeline glows (`roadmap.tsx:69,92`), mobile menu radial gradient (`navbar.tsx:201`), card grid overlays (`projects.tsx:219`, `navbar.tsx:202`), hero `grunge-text` (`hero.tsx:77`), and reverse manifesto marquee (`manifesto-flow.tsx:23,36`) all fail silently in CSS.  
   - **Fix:** Replace `rgba(var(--primary), ...)` with Tailwind v4 color-mix / opacity syntax (`shadow-[0_0_10px_color-mix(in_oklch,var(--primary)_50%,transparent)]`), define `.direction-reverse { animation-direction: reverse; }` and a real `.bg-grid-subtle` utility in `app/globals.css`, and remove dead `grunge-text`.

5. **Add `prefers-reduced-motion` support across motion components (Experience Design — WARNING)**  
   - **Impact:** Continuous animations (`ManifestoFlow`, `Preloader`, `InteractiveParticles`, `BlurReveal`, `HangingProfile`, and `Hero` scroll blur) ignore OS reduced-motion preferences.  
   - **Fix:** Wrap the app in `<MotionConfig reducedMotion="user">` in `app/[lang]/layout.tsx`, add `@media (prefers-reduced-motion: reduce)` rules to `.animate-scroll` in `app/globals.css`, and guard `InteractiveParticles` / `HangingProfile` animation loops when `matchMedia("(prefers-reduced-motion: reduce)").matches` is true.

---

## Detailed Findings

### Pillar 1: Copywriting (2/4)
- **Raw backticks in rendered copy (`lib/markdown.tsx:9-34`, `contents/en.json:5,38,70,86,120,135`):** `parseInline` only matches `**bold**` and `*italic*`. Backticked technical terms (`ESP32-S3`, `rtl_agent`, `adam-maj/tiny-gpu`, `RET`, `{N, Z, P}`, `sv2v`, `--json`, `scrcpy 5.0.1`, `dynamic-island-glass@rushank.dev`, `EAR`) render with literal `` ` `` characters in `AboutModal` and `Projects`/`ProjectModal`.
- **Misleading modal description (`dictionaries/en.json:40`, `components/modals/contact-modal.tsx:37-39`):** `contactModalDescription` reads *"Send me a message and I'll get back to you as soon as possible."* However, `ContactModal` only renders `mailto:`, `tel:`, and social links—there is no message input or form.
- **Duplicate description copy (`components/sections/hero.tsx:114-116`, `components/sections/about.tsx:59-61`):** Both Hero and About render `content.about.description` verbatim back-to-back. Hero should carry a concise positioning tagline distinct from the About section summary.
- **Hardcoded non-dictionary UI strings:**
  - `components/sections/roadmap.tsx:161`: `"Current Experience"` is hardcoded instead of using `dict`.
  - `components/widgets/hanging-profile.tsx:184`: `"VLSI & ECE"` is hardcoded.
  - `components/sections/hero.tsx:169-173,187-191`: Resume dropdown titles and tech subtitles are hardcoded in JSX instead of `dictionaries/en.json` or `contents/en.json`.
- **Unused dictionary keys (`dictionaries/en.json:22-24`):** `frontendStack`, `backendStack`, and `databaseStack` are leftover template keys not rendered in `components/sections/stack.tsx`.
- **Positive:** Zero generic CTA labels (`Submit`, `Click Here`, `OK`, `Cancel`, `Save`) were found; project and bio copy is specific and domain-authentic.

### Pillar 2: Visuals (3/4)
- **Undefined decorative utility classes:**
  - `bg-grid-white/[0.02]` in `components/sections/projects.tsx:219` and `components/layout/navbar.tsx:202` is not defined in `app/globals.css` or Tailwind v4, so no grid texture renders.
  - `grunge-text` in `components/sections/hero.tsx:77` has no CSS definition.
- **Uneven project card imagery (`contents/en.json:39,55,87,104,121,136`):** Only 2 of 8 projects (`AI Speech Enhancement & AI Flow` and `tiny-gpu 2.0`) have an `image` path; the remaining 6 have `"image": ""`, leaving 75% of cards in `components/sections/projects.tsx:207` and `components/modals/project-modal.tsx:58` without visual previews.
- **Light-mode `mix-blend-difference` contrast risk (`components/sections/hero.tsx:101,114`):** `mix-blend-difference` on the hero `<h1>` and `text-muted-foreground` paragraph can produce low-contrast mid-gray text over the light-mode background (`oklch(1 0 0)`) and portrait gradient.
- **Icon-only / card affordances (`components/sections/projects.tsx:233-235`):** The `ArrowUpRight` indicator on `ProjectCard` is purely visual with no `sr-only` label; `ThemeSwitcher` (`components/widgets/theme-switcher.tsx:27`) and `DialogContent` (`components/ui/dialog.tsx:63`) properly include `sr-only` labels.

### Pillar 3: Color (2/4)
- **Accent usage count:** `text-primary` / `bg-primary` / `border-primary` appear 16 times across `app/` and `components/`.
- **Invalid CSS color expressions:**
  - `components/sections/roadmap.tsx:69` & `:92`: `shadow-[0_0_10px_rgba(var(--primary),0.5)]` and `shadow-[0_0_10px_rgba(var(--primary),0.8)]` fail because `--primary` in `app/globals.css:102,124` is `oklch(...)`, not an `r, g, b` triplet.
  - `components/layout/navbar.tsx:201`: `bg-[radial-gradient(circle_at_50%_50%,rgba(var(--primary-rgb),0.05),transparent)]` references `--primary-rgb`, which is never defined in `app/globals.css`.
- **Hardcoded colors bypassing theme tokens:**
  - `components/sections/stack.tsx:80`: `group-hover:drop-shadow-[0_0_12px_rgba(255,255,255,0.35)]` is invisible on light mode's white background.
  - `components/layout/custom-cursor.tsx:91,100`: Hardcoded `bg-white` and `border-white/50`.
  - `components/effects/interactive-particles.tsx:72-73`: Hardcoded `rgba(255, 255, 255, ...)` / `rgba(0, 0, 0, ...)`.
  - `components/ui/dialog.tsx:23`: Hardcoded `bg-black/50`.
- **Monochrome 60/30/10 split:** `app/globals.css:94-136` sets `--primary` and `--accent` to neutral grayscale (`oklch(0.205 0 0)` / `oklch(0.922 0 0)`), so highlighted elements like the "Current Experience" card (`components/sections/roadmap.tsx:155-170`) lack a distinct chromatic 10% accent.

### Pillar 4: Typography (2/4)
- **Unwired Google Fonts (`app/[lang]/layout.tsx:14-15,159`, `app/globals.css:47-51`):** `Inter` (`--font-inter`) and `Syne` (`--font-syne`) are instantiated in `layout.tsx` (and `app/not-found.tsx:8-9`), but `app/globals.css` never maps `--font-sans` or `--font-display` in `@theme inline`. As a result, `font-sans` resolves to the default system font and `Syne` is loaded without being applied anywhere.
- **Type scale sprawl:** 13 distinct Tailwind size classes (`text-xs`, `text-sm`, `text-base`, `text-lg`, `text-xl`, `text-2xl`, `text-3xl`, `text-4xl`, `text-5xl`, `text-6xl`, `text-7xl`, `text-8xl`, `text-9xl`) plus 7 arbitrary sizes (`text-[9px]`, `text-[10px]`, `text-[11px]`, `text-[140px]`, `text-[10vw]`, `text-[20vw]`, `text-[9rem]`/`text-[12rem]`/`text-[15rem]`, `text-[10rem]`).
- **Weight sprawl:** 5 distinct font weights (`font-light`, `font-medium`, `font-semibold`, `font-bold`, `font-black`) across components.
- **Sub-12px text & wrapping risk:** `text-[9px]` (`hero.tsx:95`), `text-[10px]` (`hanging-profile.tsx:183`, `roadmap.tsx:160,180`), and `text-[11px]` (`hero.tsx:171,189`, `stack.tsx:103`, `projects.tsx:228,245`) reduce legibility on dense displays. `hero.tsx:103` applies `whitespace-nowrap` to `text-5xl` (`RUSHANK'S PORTFOLIO`), risking horizontal clipping on narrow (`320px`–`375px`) mobile screens.

### Pillar 5: Spacing (3/4)
- **Positive:** `--container-spacing` (`app/globals.css:7-50`) scales cleanly from `1rem` to `5rem` across 7 breakpoints, and `.container-void` (`app/globals.css:183-185`) provides consistent section vertical rhythm.
- **Mobile alignment bug in Roadmap (`components/sections/roadmap.tsx:120-121`):** `style={{ marginLeft: isEven ? 'auto' : '0' }}` is applied unconditionally, which right-aligns `isEven` descriptions inside left-aligned (`pl-16`) cards on mobile (`< md`). Replace with Tailwind `md:ml-auto` when `isEven` is true.
- **Hover layout shift in Contact (`components/sections/contact.tsx:43,61`):** `hover:px-8` animates horizontal padding on full-width rows, shifting child text; `translate-x-2` or `md:pl-8` transition on the inner label avoids reflow.
- **Arbitrary modal/widget dimensions:** Modals use three different arbitrary max-widths (`sm:max-w-[560px]` in `contact-modal.tsx:28`, `sm:max-w-[640px]` in `about-modal.tsx:24`, `sm:max-w-[800px]` in `project-modal.tsx:33`), and `hanging-profile.tsx:142,162` uses fixed `w-[300px] h-[350px]` and `w-[140px]`.

### Pillar 6: Experience Design (2/4)
- **Keyboard-inaccessible `ProjectCard` (`components/sections/projects.tsx:201-204`):** Uses `<div onClick={onClick}>` with no `role="button"`, `tabIndex={0}`, or `onKeyDown` handler—keyboard users cannot open any project modal.
- **Global scrollbar suppression (`app/globals.css:143-155`):** Applying `scrollbar-width: none !important` and `display: none !important` to `*` hides scrollbars inside scrollable modals (`about-modal.tsx:36`, `project-modal.tsx:42`) and the mobile drawer (`navbar.tsx:204`).
- **Broken reverse marquee (`components/effects/manifesto-flow.tsx:23,36`):** `direction-reverse` is toggled on `reverse` instances (`app/[lang]/page.tsx:31,43`), but `.direction-reverse` is not defined in `app/globals.css`, so all 4 manifesto bands scroll in the same direction.
- **No `prefers-reduced-motion` support:** `Preloader`, `ManifestoFlow`, `BlurReveal`, `InteractiveParticles`, `HangingProfile`, and `Hero` scroll-blur (`hero.tsx:32-33`) animate unconditionally.
- **Pointer-only `HangingProfile` (`components/widgets/hanging-profile.tsx:110-168`):** Drag physics only respond to pointer events with no keyboard or focus affordance (though it is hidden below `xl` in `about.tsx:40`).
- **Missing error boundaries & empty states:** No `error.tsx` or React `ErrorBoundary` exists; `Projects`, `Stack`, and `Roadmap` have no empty-state fallback; `components/widgets/language-switcher.tsx:16-18` is a dead component returning `null`.

---

## Files Audited
- `app/globals.css`
- `app/layout.tsx`
- `app/not-found.tsx`
- `app/[lang]/layout.tsx`
- `app/[lang]/page.tsx`
- `components.json`
- `components/effects/blur-reveal.tsx`
- `components/effects/interactive-particles.tsx`
- `components/effects/manifesto-flow.tsx`
- `components/layout/custom-cursor.tsx`
- `components/layout/navbar.tsx`
- `components/layout/preloader.tsx`
- `components/layout/scroll-progress.tsx`
- `components/modals/about-modal.tsx`
- `components/modals/contact-modal.tsx`
- `components/modals/project-modal.tsx`
- `components/sections/about.tsx`
- `components/sections/contact.tsx`
- `components/sections/hero.tsx`
- `components/sections/not-found-content.tsx`
- `components/sections/projects.tsx`
- `components/sections/roadmap.tsx`
- `components/sections/stack.tsx`
- `components/ui/dialog.tsx`
- `components/ui/shine-button.tsx`
- `components/widgets/hanging-profile.tsx`
- `components/widgets/language-switcher.tsx`
- `components/widgets/theme-switcher.tsx`
- `contents/en.json`
- `contents/shared.json`
- `dictionaries/en.json`
- `lib/loaders.ts`
- `lib/markdown.tsx`
- `providers/language-provider.tsx`
- `providers/smooth-scroll-provider.tsx`
