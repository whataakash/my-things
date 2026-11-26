---
name: Material You Inventory & Warranty Utility
colors:
  surface: '#fbf9f6'
  surface-dim: '#dbdad7'
  surface-bright: '#fbf9f6'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f3f0'
  surface-container: '#efeeeb'
  surface-container-high: '#eae8e5'
  surface-container-highest: '#e4e2df'
  on-surface: '#1b1c1a'
  on-surface-variant: '#43474e'
  inverse-surface: '#30312f'
  inverse-on-surface: '#f2f0ed'
  outline: '#74777f'
  outline-variant: '#c3c6cf'
  surface-tint: '#446086'
  primary: '#254267'
  on-primary: '#ffffff'
  primary-container: '#3e5a80'
  on-primary-container: '#b5d1fe'
  inverse-primary: '#acc8f4'
  secondary: '#4f616e'
  on-secondary: '#ffffff'
  secondary-container: '#d2e5f5'
  on-secondary-container: '#556774'
  tertiary: '#45413c'
  on-tertiary: '#ffffff'
  tertiary-container: '#5d5853'
  on-tertiary-container: '#d6cfc8'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d4e3ff'
  primary-fixed-dim: '#acc8f4'
  on-primary-fixed: '#001c39'
  on-primary-fixed-variant: '#2b486d'
  secondary-fixed: '#d2e5f5'
  secondary-fixed-dim: '#b6c9d8'
  on-secondary-fixed: '#0a1d29'
  on-secondary-fixed-variant: '#374955'
  tertiary-fixed: '#e9e1db'
  tertiary-fixed-dim: '#cdc5bf'
  on-tertiary-fixed: '#1e1b17'
  on-tertiary-fixed-variant: '#4a4641'
  background: '#fbf9f6'
  on-background: '#1b1c1a'
  surface-variant: '#e4e2df'
typography:
  headline-sm:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '400'
    lineHeight: 32px
  title-lg:
    fontFamily: Inter
    fontSize: 22px
    fontWeight: '400'
    lineHeight: 28px
  title-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '500'
    lineHeight: 24px
    letterSpacing: 0.15px
  title-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.1px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: 0.5px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: 0.25px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
    letterSpacing: 0.4px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.5px
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.5px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-tablet: 1.5rem
  margin: 1rem
  margin-tablet: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style
The design system embodies an unadorned, dependable, and deeply functional utility aesthetic derived directly from Android's Material 3 (Material You) specifications. Built exclusively for local-first cataloging of consumer goods, receipts, and warranty horizons, the interface values quick information retrieval and data legibility over decorative flourishes.

The visual style is strictly authentic Material 3:
- Flat, tonal layering instead of skeuomorphic gradients or dramatic dropped shadows.
- Warm, tactile neutral canvases that reduce eye strain during prolonged receipt auditing.
- High-contrast semantic badging calibrated to communicate warranty status at a glance without alarmist visual noise.
- Rigid adherence to system metrics, touch targets, and predictable platform-native ergonomics.

## Colors
The palette relies on authentic Material Design tonal palettes rooted in warm architectural neutrals, muted indigo primaries, and functional status semantics.

### Surface Tones & Containers
- **Surface**: `#FAF8F5` (Base app backdrop)
- **Surface Dim / Secondary Base**: `#F4F1EC`
- **Surface Container Lowest**: `#FFFFFF` (Elevated cards and detail plates)
- **Surface Container**: `#EDE8E1` (Default groupings, search bars, and list backgrounds)
- **Surface Container High**: `#E7E2DA` (Modals, bottom sheets)
- **Surface Container Highest**: `#E1DBD2` (Dividers, unselected control outlines)
- **On-Surface**: `#1B1C1D`
- **On-Surface Variant**: `#44474E`

### Primary & Secondary Accents
- **Primary**: `#3E5A80` (Muted indigo)
- **Primary Container**: `#D8E2FF`
- **On-Primary**: `#FFFFFF`
- **On-Primary Container**: `#001A41`
- **Secondary**: `#4F616E` (Soft slate teal)
- **Secondary Container**: `#D2E5F5`
- **On-Secondary**: `#FFFFFF`
- **On-Secondary Container**: `#0B1D29`

### Status & Semantic Color Roles
- **Active Warranty (Safe)**: Text `#103814`, Container `#D4E8D4`, Accent `#2E6930`.
- **Expiring Soon (Warning)**: Text `#2B1700`, Container `#FFDDB8`, Accent `#855300`.
- **Expired (Muted / Archived)**: Text `#201A17`, Container `#E8E2DD`, Accent `#635E59`.
- **Destructive / Error**: Text `#410002`, Container `#FFDAD6`, Accent `#BA1A1A`.

## Typography
Typography follows the official Material 3 scale using `Inter` as a robust, high-legibility standard sans-serif system surrogate.

- **Headline Small (24sp / 32sp)**: Reserved for primary screen titles (e.g., "Purchases", "Warranties") and dialog hero texts.
- **Title Medium (16sp / 24sp, Medium 500)**: Used for item titles in lists, card headers, and group separators.
- **Body Large & Medium (16sp & 14sp, Regular 400)**: Applied across purchase descriptions, metadata values, serial numbers, and receipt summaries.
- **Label Large, Medium & Small (14sp, 12sp, 11sp, Medium 500)**: Applied strictly to interactive buttons, filter chips, metadata tags, and timestamp indicators.

## Layout & Spacing
The layout adheres strictly to an 8dp spacing system (with 4dp micro-increments reserved solely for tight icon-to-label pairing and compact badges).

### Grid and Form Factors
- **Mobile (<600dp)**: Single-column flow with a `16dp` (`1rem`) canvas margin. Cards span 100% width with vertical stack gaps of `8dp` or `12dp`.
- **Tablet / Foldable (600dp - 840dp)**: Dual-pane master-detail arrangement or 2-column card grid with `24dp` margins and `16dp` gutters.
- **Desktop / Large Screens (>840dp)**: Maximum content container fixed at `1200dp` centered on screen, with multi-column tabular or card view configurations.

### Tap Targets
All interactive targets (action buttons, list items, icon buttons, checkboxes) enforce a minimum hit area of `48dp × 48dp`, even if the rendered visual icon or chip is visually more compact.

## Elevation & Depth
Depth is created using Material 3 tonal elevation and surface-container stepping, deliberately avoiding harsh drop shadows or neon blurs.

- **Elevation Level 0 (Flat)**: `Surface` (`#FAF8F5`). App background, top app bar when unscrolled.
- **Elevation Level 1 (Resting Cards & Containers)**: `Surface Container Lowest` (`#FFFFFF`) or `Surface Container` (`#EDE8E1`). Used for standard list rows, unselected filter chips, and basic search inputs. 0px shadow, separated by tone or a 1dp outline (`#E1DBD2`).
- **Elevation Level 2 (Elevated Cards / Scrolled App Bar)**: Surface Container High (`#E7E2DA`) with a diffuse, subtle ambient drop shadow: `0px 1px 2px rgba(0, 0, 0, 0.08), 0px 1px 3px rgba(0, 0, 0, 0.05)`.
- **Elevation Level 3 (Dialogs, Navigation Drawers, Bottom Sheets)**: Surface Container High (`#E7E2DA`) with `0px 4px 8px rgba(0, 0, 0, 0.12), 0px 2px 4px rgba(0, 0, 0, 0.08)`.
- **Elevation Level 4 (Floating Action Button - FAB)**: Surface Container Highest or Primary Container (`#D8E2FF`) with `0px 6px 10px rgba(0, 0, 0, 0.14)`.

## Shapes
Shapes express the standard Material 3 corner scale:

- **Full Pill (`9999px`)**: Interactive Filter Chips, Status Badges, standard Floating Action Buttons (FAB), and Pill Buttons.
- **Extra Large (`28dp` / `1.75rem`)**: Bottom Sheets, Modal Dialogs, Search Views.
- **Large (`16dp` / `1rem`)**: Purchase Cards, Receipt Image Containers, Group Panels.
- **Medium (`12dp` / `0.75rem`)**: Text Input Fields, Outlined Selectors, Date Pickers.
- **Small (`8dp` / `0.5rem`)**: Checkboxes, Snackbars, Tooltips.

## Components

### Buttons
- **Primary Filled Button**: Height `40dp`, full pill radius (`9999px`), background `Primary` (`#3E5A80`), label `On-Primary` (`#FFFFFF`), `Label Large`. Pressed state displays a 10% black or white ripple.
- **Tonal Button**: Height `40dp`, background `Primary Container` (`#D8E2FF`), label `On-Primary Container` (`#001A41`).
- **Outlined Button**: Height `40dp`, border `1dp` solid `#E1DBD2`, background transparent, text `#3E5A80`.

### Chips & Status Tags
- **Filter Chips**: Height `32dp`, pill-shaped, `Label Medium`. Unselected: border `1dp` solid `#E1DBD2`, background `#FAF8F5`, text `#44474E`. Selected: background `Secondary Container` (`#D2E5F5`), border none, text `#0B1D29`, leading checkmark icon `18dp`.
- **Warranty Status Badge**: Compact pill chip, height `24dp`, padding horizontal `8dp`.
  - *Active*: Background `#D4E8D4`, text `#103814`.
  - *Expiring Soon*: Background `#FFDDB8`, text `#2B1700`.
  - *Expired*: Background `#E8E2DD`, text `#201A17`.

### Cards & List Items
- **Inventory Item Card**: Background `#FFFFFF`, border-radius `16dp`, border `1dp` solid `#EDE8E1`. Internal layout features item photo thumbnail (48×48dp, 8dp radius) on the left, item name (`Title Medium`), purchase date and store (`Body Small`), and warranty status pill aligned to the right.
- **List Separators**: When items are displayed in flat lists, use 1dp inset horizontal dividers (`#EDE8E1`) indented by `72dp` to align with the text block.

### Inputs & Form Fields
- **Filled Text Field**: Height `56dp`, background `#EDE8E1`, rounded top corners `12dp` (bottom corners flat), bottom border `1dp` solid `#44474E` resting, transitioning to `2dp` `#3E5A80` on focus.
- **Outlined Text Field**: Height `56dp`, background transparent, border `1dp` solid `#E1DBD2` (focus: `2dp` `#3E5A80`), corner radius `12dp`.

### Checkboxes & Selection Controls
- **Checkbox**: Size `18dp × 18dp` positioned in a `48dp` tap container. Unchecked: `2dp` outline `#44474E`, corner radius `4dp`. Checked: background `#3E5A80`, checkmark `#FFFFFF`.
- **Radio Button**: Diameter `20dp` in a `48dp` container. Selected: outer ring `#3E5A80`, inner dot `10dp` `#3E5A80`.

### Floating Action Button (FAB)
- Standard FAB for adding an item/receipt: `56dp × 56dp`, corner radius `16dp` (squircle/Material 3 style), background `Primary Container` (`#D8E2FF`), icon `24dp` filled `#001A41`. Fixed to bottom-right with `16dp` offset from edge.