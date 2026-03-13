---
name: dashen-ui-spec
description: This skill should be used when the user asks to "generate UI code following Dashen App design spec", "create a page matching Dashen style", "apply Dashen typography tokens", "use Dashen color palette", "implement Dashen spacing rules", or mentions 大神 App design tokens (T1/T2/T3 font scale, PingFang SC, MiSans, 无限红 brand color, background levels). Provides the complete UI design specification for the Dashen (大神) App, including typography, colors, spacing, and component sizing.
version: 1.5.0
---

# 大神 App UI 设计规范

This skill provides the official UI design specification for the Dashen (大神) App. Apply these rules when generating any UI component, page layout, or frontend code that must match the Dashen visual style.

## Core Design Tokens (Quick Reference)

### Typography

Use **PingFang SC** as the primary typeface for Chinese content. Use **MiSans / MiSans VF** for numeric emphasis and gaming-style headings.

| Token | Size | Weight | Line Height | Use Case |
|-------|------|--------|-------------|----------|
| T1/18/18_M | 18px | Medium(500) | 24–26px | Page titles |
| T1/16/16_M | 16px | Medium(500) | 24px | Section headers |
| T2/14/14_M | 14px | Medium(500) | 18–22px | Card titles |
| T2/14/14_R | 14px | Regular(400) | 18–22px | Body text |
| T2/13/13_R | 13px | Regular(400) | 17–20px | Secondary text |
| T3/12/12_R | 12px | Regular(400) | 14–16px | Captions, labels |
| T3/10/10_M | 10px | Medium(500) | 13px | Badges, footnotes |

For the complete token list including MiSans variants, consult `references/typography.md`.

### Colors

| Token | Value | Use Case |
|-------|-------|----------|
| 文字_标题_2025改版 | `#000000` | Primary heading text |
| 文字_辅助_2025改版 | `rgba(60,60,67,0.6)` | Secondary / helper text |
| 品牌/无限红 | `#FA4A4A` | Brand CTA, likes, emphasis |
| 一级背景 | `#FFFFFF` | Page background |
| 二级背景 | `#F8F8FA` | Card / section background |
| 三级背景 | `#ECEDF2` | Input / tag background |
| 分割线 | `rgba(0,0,0,0.08)` | Standard dividers |

For the full color palette including gradients, overlay, and legacy tokens, consult `references/colors.md`.

### Spacing & Layout

| Property | Value |
|----------|-------|
| Page horizontal margin | `9px` |
| Card inner padding | `6px` |
| Card border-radius | `12px` |
| List item gap | `9px` |
| Icon-to-text gap | `3px` |

For detailed component sizing and layout examples, consult `references/spacing.md`.

## Code Generation Rules

When generating frontend code, follow these rules:

1. **CSS Variables** — Define all design tokens as CSS custom properties under `:root`. Refer to the full variable set in `references/colors.md`.
2. **Font stack** — Set `font-family: "PingFang SC", -apple-system, sans-serif` as default; use `"MiSans", "PingFang SC", sans-serif` for numeric / gaming headings.
3. **Color strictness** — Only use token-defined color values. Never introduce ad-hoc colors.
4. **Spacing base unit** — Treat `9px` as the base unit; module spacing should be multiples of this value.
5. **Border radius** — Cards use `12px`; small tags use `6–8px`.
6. **Font weight mapping** — Headings → Medium(500); body → Regular(400); special emphasis → Semibold(600) / Bold(700) with MiSans.

## Additional Resources

### Reference Files

For detailed specifications and examples, consult:

- **`references/typography.md`** — Complete T1/T2/T3 token list, MiSans special tokens, CSS class examples
- **`references/colors.md`** — Full color palette (text, brand, background, divider, overlay, gradients), CSS variable definitions
- **`references/spacing.md`** — Component sizing (navbar, tab bar, card dimensions), element spacing, border-radius rules, layout code examples