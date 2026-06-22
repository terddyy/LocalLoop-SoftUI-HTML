# Prompt for another AI coding tool

Use the attached `LocalLoop-SoftUI-HTML` frontend as the visual and interaction source of truth.

Your task is to integrate or migrate this frontend into the target production app while preserving its exact design direction:

- Warm Apple-inspired Soft UI
- Ivory and stone surfaces
- Espresso typography
- Restrained terracotta accent
- 24–30px rounded cards
- Subtle dual-direction shadows
- Mobile-first responsive behavior

Do not replace the design with generic purple gradients, generic dashboard components, or a stock shadcn layout.

Preserve these screens and interactions:

1. Landing/onboarding
2. Explore feed
3. Search and filters
4. Map with selectable pins
5. Place details
6. AI itinerary form and generated plan
7. Saved places
8. Profile

Implementation requirements:

- Keep components reusable and data-driven.
- Replace mock data in `app.js` with the production database/API.
- Wire bookmarks to authenticated users.
- Replace the illustrated map with Mapbox while keeping the same visual hierarchy.
- Connect itinerary generation to the configured Gemini API endpoint.
- Preserve responsive spacing, typography, radii, and color tokens from `styles.css`.
- Do not remove functionality already present in the prototype.
