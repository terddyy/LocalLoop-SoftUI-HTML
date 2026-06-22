# LocalLoop Soft UI — HTML/CSS/JavaScript Frontend

A dependency-free interactive frontend prototype based on the warm neutral “Design A” direction.

## Run it

You can open `index.html` directly in a browser.

For the most reliable local preview, run a tiny local server:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Files

- `index.html` — semantic screen markup and app structure
- `styles.css` — full responsive Soft UI design system
- `app.js` — navigation, search, filtering, bookmarks, map pins, place details, and itinerary interactions
- `assets/` — local SVG artwork used as place/event imagery
- `DESIGN_SYSTEM.md` — UI tokens and migration notes
- `AI_HANDOFF_PROMPT.md` — prompt you can send together with this ZIP to another AI coding tool

## Included screens

- Landing / onboarding
- Explore feed
- Search and filters
- Interactive illustrated map
- Place details
- AI itinerary planner UI
- Saved places
- Profile

## Backend integration points

The frontend currently uses a local `places` object in `app.js`. Replace it with API or Supabase data when integrating:

- `renderPlaceList()` → fetch places
- `toggleBookmark()` → bookmarks table
- `generatePlan()` → Gemini/API itinerary endpoint
- `renderMapCard()` → Mapbox markers
- Profile and notifications → authenticated user data

## Important

This is intentionally plain HTML, CSS, and JavaScript. It can be migrated into React, Next.js, Vue, Svelte, Flutter Web, or any other frontend stack without needing to untangle a UI library.
