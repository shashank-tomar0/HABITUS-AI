---
description: How to add a new module or feature to KrishiSaathi
---

# Add Module Workflow

## Steps

1. **Create the data file** in `src/data/`:
   - Use JSON format with realistic Indian agriculture data
   - Include both English and Hindi fields where applicable
   - Minimum 10 entries for demo richness

2. **Create the page** in `src/app/[module-name]/page.js`:
   - Use `'use client'` directive if the page needs interactivity
   - Import data from `src/data/`
   - Use CSS Modules for styling (`[Component].module.css`)

3. **Create reusable components** in `src/components/`:
   - One component per file
   - Each component gets its own `.module.css` file
   - Follow existing naming: `PascalCase.js` + `PascalCase.module.css`

4. **Add the route to the Navbar**:
   - Edit `src/components/Navbar.js`
   - Add a new `navLinks` entry with `href`, `label`, and `icon`

5. **Add a module card on the landing page**:
   - Edit `src/app/page.js`
   - Add a new entry in the modules array with title, description, icon, href, and color

6. **Verify**:
   - Run `npm run dev`
   - Navigate to the new route
   - Check mobile responsiveness at 375px width

## Naming Conventions
- **Routes**: lowercase kebab-case (`/mandi-rates`)
- **Components**: PascalCase (`MandiRateCard.js`)
- **Data files**: lowercase kebab-case (`mandi-rates.json`)
- **CSS classes**: camelCase in modules (`.cardContainer`)
- **Functions**: camelCase (`formatPrice()`)
