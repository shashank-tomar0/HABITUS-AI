# KrishiSaathi — Project Rules

## Architecture
- **Framework**: Next.js 14 with App Router
- **Styling**: Vanilla CSS with CSS Modules — NO Tailwind, NO styled-components
- **Data**: JSON files in `src/data/` — no database for hackathon speed
- **State**: React `useState`/`useReducer` — no external state library
- **Routing**: Next.js file-based routing under `src/app/`

## Design System
- **Colors**: Earthy agricultural palette — greens (#2D5016, #4CAF50), ambers (#F59E0B, #D97706), browns (#8B7355), cream (#FFF8E7)
- **Fonts**: Inter (UI text), Noto Sans Devanagari (Hindi text)  
- **Cards**: Glassmorphism with `backdrop-filter: blur()`, subtle box-shadows, 12px border-radius
- **Animations**: CSS transitions on hover (transform, box-shadow), 200-300ms duration, ease-out
- **Spacing**: 8px base unit (8, 16, 24, 32, 48, 64)
- **Dark mode**: Support via `prefers-color-scheme` media query in CSS

## File Conventions
| Type | Convention | Example |
|------|-----------|---------|
| Components | PascalCase | `CropCard.js` |
| CSS Modules | PascalCase.module.css | `CropCard.module.css` |
| Pages | lowercase `page.js` in route folder | `app/crops/page.js` |
| Data files | kebab-case JSON | `mandi-rates.json` |
| Utilities | camelCase | `formatPrice.js` |

## Component Rules
1. One component per file
2. Every component gets its own CSS Module
3. Use `'use client'` only when the component needs interactivity (state, effects, event handlers)
4. Props must be destructured in the function signature
5. Always include displayName-quality naming

## Data Rules
1. All crop names include `name_en` and `name_hi` fields
2. Prices in INR (₹), stored as integers (paise avoided)
3. Dates in ISO 8601 format
4. IDs use slugified names or UUIDs
5. Images referenced as paths — AI-generated or placeholder

## Bilingual Support
- All user-facing strings must have English and Hindi variants
- Use a `lang` state variable toggled by `LanguageToggle` component
- Hindi text uses Noto Sans Devanagari font
- Default language: English

## Code Quality
- No `any` types if using TypeScript (we use JS for hackathon speed)
- No inline styles — use CSS Modules
- No magic numbers — use CSS custom properties
- Error boundaries on every page
- Loading states on every data-dependent component

## Module Priority
| Module | Priority | Must-Have for Demo |
|--------|----------|-------------------|
| Crop Library | P0 | ✅ Yes |
| Community Q&A | P0 | ✅ Yes |
| Mandi Rates | P1 | ✅ Yes |
| Transport | P1 | ⚠️ Nice to have |
