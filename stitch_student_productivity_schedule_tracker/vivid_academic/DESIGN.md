---
name: Vivid Academic
colors:
  surface: '#f9f9ff'
  surface-dim: '#d8d9e3'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f3fd'
  surface-container: '#ecedf7'
  surface-container-high: '#e6e7f2'
  surface-container-highest: '#e1e2ec'
  on-surface: '#191b23'
  on-surface-variant: '#424754'
  inverse-surface: '#2e3038'
  inverse-on-surface: '#eff0fa'
  outline: '#727785'
  outline-variant: '#c2c6d6'
  surface-tint: '#005ac2'
  primary: '#0058be'
  on-primary: '#ffffff'
  primary-container: '#2170e4'
  on-primary-container: '#fefcff'
  inverse-primary: '#adc6ff'
  secondary: '#5c5f60'
  on-secondary: '#ffffff'
  secondary-container: '#e1e3e4'
  on-secondary-container: '#626566'
  tertiary: '#924700'
  on-tertiary: '#ffffff'
  tertiary-container: '#b75b00'
  on-tertiary-container: '#fffbff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d8e2ff'
  primary-fixed-dim: '#adc6ff'
  on-primary-fixed: '#001a42'
  on-primary-fixed-variant: '#004395'
  secondary-fixed: '#e1e3e4'
  secondary-fixed-dim: '#c5c7c8'
  on-secondary-fixed: '#191c1d'
  on-secondary-fixed-variant: '#454748'
  tertiary-fixed: '#ffdcc6'
  tertiary-fixed-dim: '#ffb786'
  on-tertiary-fixed: '#311400'
  on-tertiary-fixed-variant: '#723600'
  background: '#f9f9ff'
  on-background: '#191b23'
  surface-variant: '#e1e2ec'
  status-online: '#10B981'
  status-syncing: '#F59E0B'
  status-offline: '#EF4444'
  subject-math: '#DCFCE7'
  subject-arts: '#F3E8FF'
  subject-science: '#FFEDD5'
  subject-lang: '#DBEAFE'
typography:
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 28px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  margin-page: 1.25rem
  gutter-grid: 1rem
  stack-sm: 0.5rem
  stack-md: 1rem
  stack-lg: 1.5rem
---

## Brand & Style

The brand personality is **clean, playful, and focused**, specifically designed for the high-energy yet organized lifestyle of middle school and university students. It balances professional utility with a friendly, approachable aesthetic to reduce academic stress.

The chosen design style is **Corporate / Modern** with **Minimalist** influences. It prioritizes clarity and whitespace to prevent cognitive overload, while utilizing vibrant primary colors and soft pastel accents to keep the experience engaging. The interface feels lightweight and responsive, characteristic of a high-performance PWA.

- **Minimalist Layout:** Heavy use of whitespace and clear grouping of schedule items.
- **Mobile-First Utility:** Large touch targets and high-contrast typography for on-the-go usage.
- **Interactive Feedback:** Subtle shadows and clear state indicators (Sync Status) provide a sense of reliability.

## Colors

The color palette is anchored by **Vibrant Blue (#3B82F6)**, used for primary actions and brand presence. The interface utilizes a **Light Gray (bg-gray-50)** background to provide a soft contrast that is easier on the eyes during long study sessions than pure white.

### Functional Palette
- **Primary:** Actionable elements like "Add Homework" or "Import Schedule."
- **Neutral:** Surfaces use `gray-50`, while borders and dividers use a subtle `gray-200`.
- **Sync Status:** 
  - `🟢 Online`: Emerald green for successful synchronization.
  - `🟡 Syncing`: Amber for background processes.
  - `🔴 Offline`: Rose red to indicate local-only mode.

### Subject Categories (Pastels)
Subject tags use low-saturation, high-lightness pastel hues to allow for color-coding without competing with the primary brand blue. These are used for card accents and category chips.

## Typography

This design system uses a dual-font approach to balance playfulness with utility. 
- **Plus Jakarta Sans** is used for headlines to provide a friendly, modern, and open feel. 
- **Inter** is used for body text, lists, and inputs to ensure maximum legibility and a systematic feel, especially on small mobile screens.

**Hierarchy Rules:**
- Use `headline-lg` for Page Titles and Dashboard headers.
- Use `body-lg` for task titles and subject names in list views.
- Use `label-sm` for secondary metadata like "Room 403" or "Due in 2 days."

## Layout & Spacing

The layout follows a **Fluid Grid** model optimized for **Mobile-First** interaction. 

### Breakpoints & Reflow
- **Mobile (< 640px):** Single column. Full-width cards with `1.25rem` side margins.
- **Tablet (640px - 1024px):** 2-column masonry or grid for homework cards. Fixed side navigation or bottom bar.
- **Desktop (> 1024px):** Max-width container of `1200px`. 3-column layout (Nav / Main Content / Statistics Sidebar).

### Spacing Rhythm
A strict 4px/8px-based spacing system is used. 
- **Internal Card Padding:** `1rem` (16px).
- **Vertical spacing between list items:** `0.75rem` (12px).

## Elevation & Depth

To maintain a clean and minimalist look, this design system avoids heavy shadows and instead uses **Tonal Layers** combined with **Low-contrast Outlines**.

- **Cards:** Use `shadow-sm` (a very soft, diffused shadow) to separate them from the `gray-50` background.
- **Interactive Surface:** Active states for inputs and cards use a `2px` solid primary blue border instead of an elevation change.
- **Overlays:** Modals and bottom sheets use a `backdrop-blur-md` with a semi-transparent white overlay to maintain context of the background schedule.

## Shapes

The shape language is friendly and modern, characterized by **highly rounded corners** to evoke a "playful yet professional" feel.

- **Cards & Containers:** `rounded-xl` (1rem) is the standard for schedule and homework items.
- **Buttons & Chips:** `rounded-full` (pill-shaped) to distinguish them as highly interactive elements.
- **Form Inputs:** `rounded-lg` (0.5rem) to provide a stable, functional look.

## Components

### Buttons
- **Primary:** Solid Vibrant Blue (#3B82F6) with white text, `rounded-full`.
- **Secondary (Google Sign-in):** White background, `gray-200` border, `rounded-full`. Features the Google multi-color icon.
- **Icon Buttons:** Ghost style (no background) with `gray-500` icons, becoming Primary Blue on hover/tap.

### Cards
- **Schedule Card:** White background, `rounded-xl`, `shadow-sm`. Features a left-side accent bar colored by the Subject Category pastel.
- **Homework Card:** White background, `rounded-xl`. Includes a checkbox on the left and a "Due Date" label in the bottom right.

### Inputs & Selection
- **Text Inputs:** White background, `gray-300` border. On focus, the border becomes `2px solid #3B82F6`.
- **Checkboxes:** Circular (rounded-full) to match the button style. Becomes solid Blue with a white checkmark when `completed`.

### Status Indicators
- **Sync Status:** A small pill in the navigation or header containing a colored dot and text (e.g., "🟢 Online"). Uses `label-sm` typography and a light gray background.

### Subject Tags
- Small, pill-shaped chips using the pastel subject colors with darkened text of the same hue for accessibility.