---
description: Start the development server and work on KrishiSaathi
---

# Development Workflow

## Prerequisites
- Node.js 18+ installed
- Project dependencies installed

## Steps

// turbo-all

1. Install dependencies (if not already done):
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open the browser to verify:
- Navigate to `http://localhost:3000`
- Verify the landing page loads with the hero section and 4 module cards
- Check each module route: `/crops`, `/community`, `/mandi`, `/transport`

4. If making changes, the dev server supports hot reload — just save the file.

## Module URLs
| Module | Route | Description |
|--------|-------|-------------|
| Home | `/` | Landing page with hero + module cards |
| Crop Library | `/crops` | Crop listing with search/filter |
| Crop Detail | `/crops/[slug]` | Individual crop page |
| Community Q&A | `/community` | Question listing |
| Ask Question | `/community/ask` | Post a new question |
| Question Detail | `/community/[id]` | View question + answers |
| Mandi Rates | `/mandi` | Price dashboard |
| Transport | `/transport` | Request pickup flow |
