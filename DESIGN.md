# Café POS design identity (unique, pattern-inspired — no logos/trademarks copied)

## Pattern analysis: Swiggy / Zomato / Blinkit / legacy POS
- Swiggy: orange appetite palette, sticky header, category rails, ADD stepper, sticky green cart bar with item count + total, bottom nav on mobile. Reaction: ordering feels 1-tap, cart always visible.
- Zomato: red accent, veg/non-veg marks prominent, category chips with active state while scrolling a long menu, status/rating pills. Reaction: scanning + trust at a glance.
- Blinkit: yellow-green, huge tap targets, quantity stepper replaces ADD, dense cards, instant feedback. Reaction: speed, staff-friendly.
- Legacy POS (Petpooja-style): dense tables, small buttons, training-heavy. Reaction: powerful but slow to learn — our counter grid + big-button mode is the antidote.

## Our unique identity
- Palette: brand orange #FC5A0A → tomato #E23744 gradient heroes, leaf green #128C3E only for ADD/paid/positive, cream #FFF9F2 background, ink #1C1C28 text. No competitor logo, name or artwork.
- Shape: rounded-3xl cards, pill buttons (min 48px), soft warm shadows.
- Type: heavy black headings, tabular numbers for money/qty.

## Micro-interactions
- Tap: buttons scale .98, ADD scales .95; qty number pops on change.
- Stepper: ADD + → green − qty + (Blinkit pattern), submits same qty_<id> field.
- Sticky cart bar slides up with live count + total incl. tax; CTA scrolls to checkout.
- Category chips: sticky, scrollspy active = ink pill.
- Status pills: new (pulsing red count), preparing (amber), done/paid (green), source pills colour-coded.
- Skeletons: shimmer placeholders + spinner buttons (no blank pages).
- Empty states: orders/menu explain next action.
- Motion: fade-up page entry, slide-up cart, pop qty; respects prefers-reduced-motion.
