# Design System

## The Claim

Every pixel is `UI = f(theme, document)`. A token resolved from a named scale, never a literal invented at render time.

## Two Doorways

1. **Visual Canvas** (front door): where you interact visually. Decision cards, probability sliders, simulation visualizations.
2. **Structural Inspector** (back door): the raw data. JSON view of the decision, probability tree, simulation parameters.

## Tokens

### Color (Dark Default)

| Token | Value | Use |
|-------|-------|-----|
| `bg` | #0E0E10 | Canvas background |
| `surface` | #17171C | Panels, cards |
| `surface-2` | #1F1F26 | Raised controls |
| `border` | #2C2C35 | Hairlines |
| `border-strong` | #3A3A45 | Focus rings |
| `text` | #EDEDF0 | Primary text |
| `text-dim` | #9A9AA6 | Secondary text |
| `text-faint` | #63636E | Tertiary, placeholders |
| `accent` | #5C7CFF | Primary actions |
| `accent-hover` | #7192FF | Hover state |
| `accent-pressed` | #4665E0 | Pressed state |
| `danger` | #FF5C5C | Destructive |
| `success` | #4CAF50 | Positive outcomes |
| `warning` | #FF9800 | Caution |

### Typography

| Token | Size | Weight | Line-height |
|-------|------|--------|-------------|
| `display` | 28px | 600 | 34px |
| `title` | 20px | 600 | 26px |
| `heading` | 15px | 500 | 20px |
| `body` | 13px | 400 | 18px |
| `label` | 12px | 500 | 16px |
| `caption` | 11px | 400 | 14px |

### Spacing (8-point grid)

`2, 4, 8, 12, 16, 24, 32, 48, 64`

### Radius

| Token | Value |
|-------|-------|
| `radius-sm` | 4px |
| `radius-md` | 8px |
| `radius-lg` | 12px |

## Layout

- **Left Rail**: Navigation (Dashboard, New, History, Patterns). 240px fixed.
- **Main Canvas**: Context-specific view. Flexible.
- **Right Inspector**: Structural view. 320px, collapsible.

## Components

- **Card**: Surface container with border, padding 16px
- **Button**: Accent background, 8px 16px, radius-md
- **Input**: Surface-2 background, border, 8px 12px
- **Slider**: For probability input, accent track
- **Pill**: For tags/status, surface-2, radius-lg
- **Stat**: Large number + label, for dashboard stats
- **Distribution**: WebGPU-rendered histogram

## Performance

- Every interaction ≤100ms response
- WebGPU for all visualizations (no canvas2d)
- No layout thrashing
- Animations at 60fps
