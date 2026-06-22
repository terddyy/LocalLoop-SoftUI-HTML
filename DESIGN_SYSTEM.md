# LocalLoop Design System

## Direction

Apple-inspired Soft UI with warm local-lifestyle character. The interface avoids generic purple/blue AI gradients and instead uses natural ivory, stone, espresso, and terracotta.

## Core colors

- Background: `#EEE8DF`
- App surface: `#F8F3EC`
- Strong surface: `#FFFDF9`
- Muted surface: `#EFE6DA`
- Primary ink: `#232320`
- Muted text: `#77716A`
- Accent: `#C78D5F`
- Deep accent: `#A8683E`
- Soft accent: `#EAD4BE`

## Shape

- Main cards: 24px radius
- Large containers: 30px radius
- Inputs: 17–18px radius
- Buttons: 17px radius
- Icon buttons: 15px radius

## Depth

Use dual-direction shadows sparingly:

```css
box-shadow:
  8px 8px 20px rgba(141,121,99,.14),
  -8px -8px 20px rgba(255,255,255,.82);
```

For pressed/inset controls:

```css
box-shadow:
  inset 3px 3px 8px rgba(141,121,99,.13),
  inset -3px -3px 8px rgba(255,255,255,.75);
```

## Typography

- Font: Inter with Apple system fallbacks
- Screen heading: 29px / 800 / tight tracking
- Section title: 18px / 700
- Card title: 12–15px / 700
- Body: 10–13px / 400–500

## Interaction principles

- The bottom navigation is persistent on primary screens.
- The center “Plan” action receives stronger visual emphasis.
- Place cards are fully clickable; bookmark controls stop propagation.
- Search, category, distance, and open-now filters update the feed immediately.
- Primary motion is subtle: 200–350ms, no excessive bounce.

## Migration strategy

Convert each `[data-screen]` section into its own page/component. Keep the CSS custom properties as global design tokens. The `places` object can become API data, while render functions can become component loops.
