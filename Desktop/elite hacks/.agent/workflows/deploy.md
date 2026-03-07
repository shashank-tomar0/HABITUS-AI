---
description: Deploy KrishiSaathi to Vercel for production
---

# Deployment Workflow

## Prerequisites
- Vercel CLI installed: `npm i -g vercel`
- Vercel account linked

## Steps

1. Ensure the production build passes:
```bash
npm run build
```

2. Deploy to Vercel:
```bash
vercel --prod
```

3. Verify the deployment:
   - Open the Vercel URL in the browser
   - Check all 4 module routes load correctly
   - Test on mobile viewport
   - Confirm images and fonts load properly

## Environment Variables (if needed later)
| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL |
| `AGMARKNET_API_KEY` | Agmarknet API key (if live data) |

## Quick Deploy (no Vercel CLI)
1. Push to GitHub
2. Connect repo to Vercel dashboard
3. Vercel auto-deploys on push to `main`
