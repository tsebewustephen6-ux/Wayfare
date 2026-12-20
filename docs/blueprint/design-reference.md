# Wayfare Visual & Component Design Reference

> **Read this before writing ANY frontend code.** Also inspect the visual reference mockups in this folder:
> - `docs/blueprint/ref-homepage-ui.jpg` (Customer Marketplace aesthetic)
> - `docs/blueprint/ref-dashboard-ui.jpg` (Owner Console aesthetic)

---

## 1. Aesthetic Benchmark: Architectural Light Editorial
We synthesize **Porsche Finder** (restraint, crisp light surfaces, dark framed hero photography), **Turo / Airbnb** (trust-first marketplace cards, pill filters, transparent pricing), and **Stripe / Linear** (hairline borders, tabular monospace figures, calm data hierarchy).

### Strict DO / DON'T Rules (Zero AI Slop)
| DO | DON'T |
| --- | --- |
| Use warm alabaster `#FAFAF8` canvas + `#FFFFFF` cards + `1px` `#E6E4DD` hairline borders | Do NOT use dark black + gold (`#090A0F` + `#D4A853`) clichés or neon glows |
| Use deep carbon `#0F1115` for primary buttons and strong headings | Do NOT use default bright Tailwind `#2563EB` blue buttons everywhere |
| Use `JetBrains Mono` with `tabular-nums` for all prices, dates, and KPI numbers | Do NOT mix proportional fonts in price breakdowns or dashboard tables |
| Use `banner.png` (dark studio silver SUV) inside the dark `#0C0F14` framed hero | Do NOT place the light-blue `hero.png` on a dark background |
| Custom-style `react-day-picker` and `Recharts` tooltips to match the design tokens | Do NOT leave default library styles or default white Recharts tooltips |
| Use `<ConfirmModal />` and `<Skeleton />` loaders | Do NOT use `window.confirm()` or bare spinning circles for page loads |

---

## 2. Exact Color & Typography Scale

```css
@import "tailwindcss";

@theme {
  --color-canvas: #FAFAF8;
  --color-surface: #FFFFFF;
  --color-surface-subtle: #F3F2EE;
  --color-hero-dark: #0C0F14;
  --color-border: #E6E4DD;
  --color-border-strong: #CFCBC0;
  --color-ink: #0F1115;
  --color-ink-muted: #5E6470;
  --color-amber-star: #C68B2C;
  --font-sans: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
}
```

- **Spacing rhythm:** Generous section padding (`py-16 md:py-24`), max container `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`.
- **Radii:** Cards `rounded-2xl`, framed hero/banner `rounded-3xl`, buttons/inputs `rounded-xl`, pills/badges `rounded-full`.
- **Elevation:** Flat by default with `border border-[#E6E4DD]`; subtle lift on interactive cards (`hover:shadow-[0_12px_32px_rgba(15,17,21,0.06)] hover:border-[#CFCBC0]`).

---

## 3. Hard-to-Get-Right Component Reference Patterns

### A. `CarCard` Anatomy
```text
┌────────────────────────────────────────┐
│ [Available]                 [★ 4.9 (8)]│  <- 16:10 photo, subtle hover zoom
│                                        │
├────────────────────────────────────────┤
│ Porsche 911 Carrera                    │  <- 17px semibold #0F1115
│ 2025 · Coupe · New York                │  <- 13px #5E6470
│                                        │
│ 2 seats   Gas   Automatic   2025       │  <- compact 2x2 or 4-col muted icon row
├────────────────────────────────────────┤
│ $340 / day                 View →      │  <- JetBrains Mono tabular price + hover cue
└────────────────────────────────────────┘
```

### B. `react-day-picker` Custom Theme Rules (`index.css`)
- Override `.rdp-root` variables:
  - `--rdp-accent-color: #0F1115`
  - `--rdp-accent-background-color: #F3F2EE`
  - `--rdp-range_middle-background-color: #F3F2EE`
  - `--rdp-range_middle-color: #0F1115`
- Booked/disabled dates: `opacity: 0.35; text-decoration: line-through; cursor: not-allowed;`

### C. `Recharts` Custom Tooltip Pattern
Always pass a custom `<Tooltip content={<RevenueTooltip />} />` styled as:
`rounded-xl border border-[#E6E4DD] bg-white px-3.5 py-2.5 shadow-lg text-xs` with `font-mono tabular-nums` for currency values.
