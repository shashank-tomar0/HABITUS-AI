---
description: Build and verify the production bundle for KrishiSaathi
---

# Production Build Workflow

## Steps

// turbo-all

1. Run linting:
```bash
npm run lint
```

2. Build the production bundle:
```bash
npm run build
```

3. Start the production server to verify:
```bash
npm run start
```

4. Open browser and verify all 4 module routes render correctly:
- `/` — Landing page
- `/crops` — Crop Library listing
- `/community` — Community Q&A listing
- `/mandi` — Mandi Rates dashboard
- `/transport` — Transport request page

## Expected Output
- Build should complete with **0 errors**
- All routes should be statically generated or server-rendered successfully
- No console errors in the browser
