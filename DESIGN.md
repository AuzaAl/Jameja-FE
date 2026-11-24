---
name: JaMeja POS Design System
description: High-density tactile restaurant POS, floor plan management, and real-time order counter system combining monochrome zinc foundations with high-contrast semantic table states.
colors:
  primary: "#09090B"
  on-primary: "#FFFFFF"
  primary-container: "#27272A"
  on-primary-container: "#FAFAFA"
  secondary: "#4D4D57"
  on-secondary: "#FFFFFF"
  secondary-container: "#F4F4F6"
  on-secondary-container: "#18181B"
  tertiary: "#2563EB"
  on-tertiary: "#FFFFFF"
  tertiary-container: "#EFF6FF"
  on-tertiary-container: "#1E40AF"
  neutral: "#F8F8FA"
  surface: "#FFFFFF"
  surface-well: "#F4F4F5"
  surface-muted: "#F1F5F9"
  surface-sidebar: "#FAFAFA"
  border-subtle: "#E4E4E7"
  text-primary: "#09090B"
  text-secondary: "#18181B"
  text-muted: "#71717A"
  text-slate-hint: "#64748B"
  status-available-bg: "#F1F5F9"
  status-available-text: "#1E293B"
  status-occupied-bg: "#FEF3C7"
  status-occupied-text: "#92400E"
  status-billed-bg: "#FFEDD5"
  status-billed-text: "#9A3412"
  status-calling-bg: "#FFE4E6"
  status-calling-text: "#9F1239"
  status-reserved-bg: "#F3E8FF"
  status-reserved-text: "#5B21B6"
  status-dirty-bg: "#EFEBE9"
  status-dirty-text: "#4E342E"
  status-blocked-bg: "#E4E4E7"
  status-blocked-text: "#3F3F46"
  status-success-bg: "#ECFDF5"
  status-success-text: "#065F46"
typography:
  display:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "2rem"
    fontWeight: 700
    lineHeight: "1.15"
    letterSpacing: "-0.03em"
    fontFeature: "'tnum' on, 'cv05' on"
  headline:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: "1.25"
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: "1.35"
    letterSpacing: "-0.015em"
  subtitle:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: "1.4"
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: "1.5"
    letterSpacing: "0em"
  body-sm:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: "1.4"
    letterSpacing: "0em"
  label:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    lineHeight: "1.2"
    letterSpacing: "0.04em"
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: "1.3"
    letterSpacing: "0em"
rounded:
  xs: "6px"
  sm: "8px"
  md: "10px"
  lg: "12px"
  xl: "16px"
  2xl: "20px"
  full: "9999px"
spacing:
  2xs: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  2xl: "32px"
  3xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.subtitle}"
    rounded: "{rounded.md}"
    padding: "0px 12px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.primary-container}"
    textColor: "{colors.on-primary-container}"
    typography: "{typography.subtitle}"
    rounded: "{rounded.md}"
    padding: "0px 12px"
    height: "44px"
  checkout-primary-cta:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.title}"
    rounded: "{rounded.lg}"
    padding: "0px 16px"
    height: "52px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    padding: "0px 12px"
    height: "36px"
  button-ghost:
    backgroundColor: "{colors.secondary-container}"
    textColor: "{colors.on-secondary-container}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    padding: "0px 8px"
  search-input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0px 12px"
    height: "40px"
  segmented-control-well:
    backgroundColor: "{colors.surface-well}"
    textColor: "{colors.secondary}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "3px"
    height: "36px"
  segmented-control-active:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    height: "30px"
  dish-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    typography: "{typography.subtitle}"
    rounded: "{rounded.lg}"
    padding: "12px"
    width: "229px"
    height: "240px"
  order-item-panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "12px 0px"
    width: "358px"
    height: "100px"
  table-node-occupied:
    backgroundColor: "{colors.status-occupied-bg}"
    textColor: "{colors.status-occupied-text}"
    typography: "{typography.title}"
    rounded: "{rounded.xl}"
    size: "86px"
  sidebar-nav-item-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.subtitle}"
    rounded: "{rounded.sm}"
    padding: "0px 10px"
    height: "34px"
---

# Design System: JaMeja POS Design System

## Overview

**Creative North Star: "Tactile Operational Clarity"**

JaMeja POS pairs quiet daylight precision with warm ambient hospitality. Operational surfaces—counter POS, floor plans, kitchen/bar displays, and customer QR ordering—rest on a low-glare zinc canvas (`#F8F8FA`) where chrome recedes and high-contrast semantic color activates strictly to signal live operational telemetry (table occupancy, waiter calls, kitchen readiness, and active selections).

Primary controls reject flat digital styling in favor of instrument-grade physical tactility: obsidian diagonal gradients (`#525252` to `#0A0A0A`) with top radial specular rims, inset segmented wells, concentric radii, and directional top-to-bottom specular borders (`100%` top fading to `10%` bottom) that eliminate harsh outlines during long rush-hour shifts.

**Key Characteristics:**

- **Quiet Chrome, Real Warmth:** Neutral zinc structure lets real food photography and live operational status carry all visual energy.
- **Instrument-Grade Tactility:** Keycap-like obsidian CTAs, physical chair-rimmed squircle table nodes (`86px`), and recessed control wells.
- **Calm Under Rush Hour:** High information density (`4/5`) organized on a strict `4px` spatial grid with `tabular-nums` alignment and crisp `150ms–220ms` state transitions (`cubic-bezier(0.22, 1, 0.36, 1)`).
- **Zero Decorative Noise:** No neon/cyberpunk glows, no bouncy cartoon physics, no blurry glassmorphism stacks, and no harsh uniform solid borders outside P0 emergencies.

## Colors

Monochrome zinc handles all structural chrome, while chromatic hues are strictly reserved for operational telemetry and active selection focus.

### Primary

- **Obsidian Ink** (`#09090B`): Anchors primary transaction commitments, active navigation items, headings, and high-contrast keycap CTAs (using a `135deg` diagonal gradient from `#525252` to `#0A0A0A` with `#FFFFFF` text and icons).
- **Obsidian Container** (`#27272A`): Hover and pressed container state for primary dark actions, paired with `#FAFAFA` foreground text.

### Secondary

- **Operational Slate** (`#4D4D57`): Secondary action labels, inactive navigation items, and dish preparation metadata (`12 min`).
- **Soft Zinc Pill** (`#F4F4F6`): Order ID capsules (`#1042`), quantity stepper wells, and ghost action backgrounds with `#18181B` foreground.

### Tertiary

- **Telemetry Electric Blue** (`#2563EB`): Active selection focus, inline edit triggers (`+ Add note`), and primary revenue trend lines, paired with **Ice Selection Tint** (`#EFF6FF`) and **Deep Cobalt** (`#1E40AF`) text on selected table nodes.

### Neutral

- **Daylight Matte Canvas** (`#F8F8FA`): Low-glare application background across POS, Admin, and operational workspaces.
- **Pure Card Surface** (`#FFFFFF`): Elevated interactive cards, order panels, active segmented tabs, and modals.
- **Recessed Well** (`#F4F4F5`): Inset troughs for segmented controls and search fields.
- **Muted Strip** (`#F1F5F9`) & **Sidebar Dock** (`#FAFAFA`): KOT alert strips and fixed `240px` navigation chrome.
- **Specular Hairline** (`#E4E4E7`): Base tint for directional top-to-bottom specular borders (`100%` top to `10%` bottom).
- **Text Hierarchy:** **Primary Ink** (`#09090B`), **Secondary Ink** (`#18181B`), **Muted Zinc** (`#71717A`) for placeholders and shortcuts, and **Slate Hint** (`#64748B`) for financial line-item labels.

### Semantic Telemetry

- **Available** (`#F1F5F9` fill, `#1E293B` text): Calm slate-tinted open tables.
- **Occupied / Preparing** (`#FEF3C7` fill, `#92400E` text): Warm amber signal for seated diners and active prep.
- **Billed** (`#FFEDD5` fill, `#9A3412` text): Orange alert for tables awaiting payment collection.
- **Calling (P0 Urgent)** (`#FFE4E6` fill, `#9F1239` text): Rose-crimson signal for immediate waiter assistance.
- **Reserved / Hold** (`#F3E8FF` fill, `#5B21B6` text): Violet fill for upcoming reservations or held tables.
- **Dirty** (`#EFEBE9` fill, `#4E342E` text): Warm taupe for tables requiring bussing.
- **Blocked** (`#E4E4E7` fill, `#3F3F46` text): Desaturated zinc for out-of-service tables.
- **Success / Served** (`#ECFDF5` fill, `#065F46` text): Emerald indicator for served items and positive revenue deltas.

### Named Rules

**The Telemetry-Only Color Rule.** Chromatic colors must never be used as decorative accents. When the restaurant floor is idle, the interface returns to calm monochrome zinc.

## Typography

**Display & Body Font:** Inter (with `-apple-system, BlinkMacSystemFont, sans-serif` fallback)
**Label/Mono Font:** JetBrains Mono (with `ui-monospace, SFMono-Regular, monospace` fallback)

**Character:** Inter provides high x-height legibility on dense `1024px–1440px` touchscreens, while JetBrains Mono anchors ticket IDs, keyboard shortcuts (`⌘K`), and tabular counters.

### Hierarchy

- **Display Metric** (`700`, `2rem` / `32px`, `1.15` line-height, `-0.03em` tracking): Top-level financial KPIs and totals with `tabular-nums`.
- **Headline** (`700`, `1.375rem` / `22px`, `1.25` line-height, `-0.025em` tracking): Workspace greetings, drawer titles, and payable checkout totals.
- **Title** (`600`, `1rem` / `16px`, `1.35` line-height, `-0.015em` tracking): Table identifiers (`T-1`–`T-14`) and card section headers.
- **Subtitle** (`600`, `0.875rem` / `14px`, `1.4` line-height, `-0.01em` tracking): Dish titles, unit prices, and primary CTA labels.
- **Body** (`400`, `0.875rem` / `14px`, `1.5` line-height): Order modifier notes, pickup instructions, and inbox descriptions.
- **Body Small** (`500`, `0.75rem` / `12px`, `1.4` line-height): Secondary button labels, prep metadata, and financial breakdown labels.
- **Label Caps** (`600`, `0.6875rem` / `11px`, `0.04em` tracking, uppercase): Compact status pills and sidebar section headers (`WORKSPACE`).
- **Mono** (`500`, `0.75rem` / `12px`, `1.3` line-height): Order ID chips (`#1042`) and keyboard shortcut badges (`⌘K`, `ESC`).

### Named Rules

**The Tabular Numerals Rule.** Every currency amount, quantity stepper, seat capacity, percentage, and order timer must enable `tabular-nums` so live updates never shift columns.

## Layout

Layouts organize fixed operational zones around scrollable content wells so primary navigation and checkout commitments never scroll out of reach.

- **Dashboard & POS Shell:** Fixed `240px` left sidebar (`#FAFAFA`) separating Brand + Search (`36px`) + Navigation Stack (`34px` rows) from the bottom User Shift Dock (`62px`), paired with a flexible main canvas (`24px` outer padding, `16px` grid gaps).
- **Counter POS Split:** Flexible dish catalog grid (`16px` gap) paired with a fixed `400px` right Order Panel (`358px` content width with `20px` horizontal padding) following a 3-zone rhythm: fixed header (`~129px`), scrollable item list, and sticky checkout footer (`~263px`).
- **Floor Plan Workspace:** Full-canvas spatial map paired with a collapsible `360px` right-hand Inbox drawer for live table and waiter requests.
- **Spacing Rhythm (`4px` base unit):** `4px` (`2xs`), `8px` (`xs`), `12px` (`sm`), `16px` (`md`), `20px` (`lg`), `24px` (`xl`), `32px` (`2xl`), `48px` (`3xl`).

## Elevation & Depth

JaMeja POS rejects heavy drop shadows and blurry glassmorphism (`backdrop-filter`) in favor of **Directional Specular Light**—separating surfaces with `1px` top-to-bottom fading strokes (`100%` top → `10%` bottom) and micro ambient depth.

### Shadow & Stroke Vocabulary

- **Directional Neutral Specular** (`1px` vertical linear gradient `#E4E4E7` `100%` top → `10%` bottom; `#3F3F46` in dark mode): Standard edge treatment on cards, inputs, panels, and secondary buttons, paired with `0 1px 2px rgba(9, 9, 11, 0.04)`.
- **Primary Specular Rim** (`1px` radial gradient `#FFFFFF` `100%` top-center → `10%` bottom): Top keycap highlight on obsidian gradient CTAs.
- **Status Specular Stroke** (`1px` vertical gradient matching semantic status color `100%` top → `10%` bottom + `inset 0 1px 0 rgba(255, 255, 255, 0.65)`): Used on floor plan table nodes and status cards.
- **Floating Popover Shadow** (`0 8px 20px -4px rgba(9, 9, 11, 0.10)`): Reserved strictly for chart tooltips, dropdowns, and popovers.
- **P0 Urgent Solid Stroke** (`1.5px solid #F43F5E`): Used exclusively for repeating `Calling` alerts, fatal errors, and destructive confirmations.

### Named Rules

**The Directional Specular Rule.** Standard cards, inputs, and buttons must never use harsh solid outlines; borders fade vertically from `100%` at the top to `10%` at the bottom, reserving solid outlines strictly for P0 urgent alerts and WCAG AA keyboard focus rings.

## Shapes

Corner radii follow a strict concentric progression (`R_inner = R_outer - Padding`) so nested controls align optically.

- **Micro (`6px`):** Keyboard shortcut badges (`⌘K`), legend swatches, and table chair bars (`28px × 5px`).
- **Compact (`8px`):** Active segmented tab (`30px` height), secondary buttons, and header action pills.
- **Standard (`10px`):** Segmented control well (`36px`), secondary action toolbar (`36px`), KOT strip (`36px`), and search inputs (`40px`).
- **Card (`12px`):** Primary checkout CTA (`52px`), menu dish cards (`229px × 240px`), order thumbnails (`74px × 74px`), and inbox cards.
- **Spatial Node (`16px` & `20px`):** Floor plan table squircles (`86px × 86px`, `16px` radius) and main workspace containers (`20px` radius).
- **Capsule (`9999px`):** Order ID chips, status badges, category pills, and `- 1 +` quantity steppers.

## Components

### Buttons

- **Shape:** Concentric rounded (`12px` for `52px` Tier-1 checkout CTA, `10px` for `44px` Tier-2 standard action, `8px–10px` for `36px` Tier-3 toolbar button, `6px–8px` for `24px–28px` Tier-4 quick control).
- **Primary:** Diagonal obsidian gradient (`#525252` → `#0A0A0A`) with `#FFFFFF` text/icons and `1px` top radial specular stroke.
- **Hover / Focus:** Transitions (`150ms–220ms`) to `#27272A` container; keyboard focus shows a sharp WCAG AA ring.
- **Secondary / Ghost:** Pure `#FFFFFF` surface with neutral specular border (`36px` height) or `#F4F4F6` ghost pill.

### Chips

- **Style:** Capsule (`9999px` radius) using `#F4F4F6` for neutral Order IDs (`JetBrains Mono`) or semantic status fills with status specular borders.
- **State:** Active category/filter chips adopt `#09090B` or semantic status specular borders; inactive chips stay `#F4F4F5` or `#FFFFFF`.

### Cards / Containers

- **Corner Style:** `12px` for item/dish cards, `16px` for section cards and table nodes, `20px` for main floor canvas.
- **Background:** `#FFFFFF` over `#F8F8FA` canvas.
- **Shadow Strategy:** Micro ambient shadow (`0 1px 2px rgba(9, 9, 11, 0.04)`) + directional neutral specular stroke.
- **Internal Padding:** `12px` for dish/inbox cards, `16px–24px` for dashboard/modal containers.

### Inputs / Fields

- **Style:** `40px` height (`36px` in sidebar), `10px` radius, `#FFFFFF` or `#F4F4F5` well fill with directional neutral specular stroke.
- **Focus:** Sharp WCAG AA focus ring (`focus-visible`) without distorting layout.
- **Error / Disabled:** Validation errors escalate to P0 solid `#F43F5E` stroke; disabled states reduce opacity to `50%`.

### Navigation

- **Desktop Sidebar:** `240px` fixed `#FAFAFA` dock with `34px` nav items (`9px` optical radius); active route uses the obsidian gradient + `#FFFFFF` icon/text, inactive routes use `#4D4D57` text and `#71717A` icons.
- **Segmented Tabs:** `36px` `#F4F4F5` well (`10px` radius, `3px` padding) containing `30px` active `#FFFFFF` pill (`8px` radius, neutral specular stroke).

### Floor Plan Table Object

- **Geometry:** `86px × 86px` semantic squircle (`16px` radius) surrounded by `4` external chair bars (`28px × 5px` top/bottom, `5px × 28px` left/right, `2px` gap), top-right overlapping status pill, bold table ID (`T-1`), and `tabular-nums` seat count.

## Do's and Don'ts

### Do:

- **Do** reserve high-saturation chromatic fills strictly for live table states, kitchen/bar alerts, and financial deltas so staff can scan a 14-table floor plan in under one second.
- **Do** enable `tabular-nums` on all currency amounts, seat capacities, order timers, and quantity steppers, and include tax/service percentages in labels (e.g., `Service charge (3%)`, `Tax (5%)`).
- **Do** apply directional specular gradient strokes (`100%` top → `10%` bottom) on standard white cards, inputs, and secondary buttons over `#F8F8FA`.
- **Do** keep primary transaction CTAs in obsidian gradient (`#525252` → `#0A0A0A`) with top radial specular highlight and minimum `44px–52px` touch targets.

### Don't:

- **Don't** use harsh solid black (`#09090B`) or thick uniform outlines on standard cards, inputs, or panels; reserve solid `#F43F5E` (`1.5px`) strictly for P0 urgent alerts, fatal errors, and destructive confirmations.
- **Don't** apply neon/cyberpunk purple-to-pink gradients, glowing dark-mode orbs, or decorative background dot grids to the POS workspace.
- **Don't** use `backdrop-filter` glassmorphism stacks or bouncy cartoon spring animations that degrade tablet frame rates or legibility under restaurant lighting.
- **Don't** use playful consumer-app emojis or vague copy in operational labels during rush-hour workflows.
