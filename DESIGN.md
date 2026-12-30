# Café POS design identity (unique, pattern-inspired — no logos/trademarks copied)

## Unique identity
- **Deep teal `#0E5E4A` primary** (`brand-600`): headers/heroes, primary buttons, ADD/stepper,
  sticky cart, table tiles, active chips/nav. Calm, premium, café-like.
- **Marigold `#F2A007` accent** (`accent-500`): highlights only — table pill, "most popular",
  cart CTA, ageing-order ring, focus/hover edges, favicon dot. Never a full-page wash;
  pair with ink text (white on marigold fails contrast).
- **Cream `#FFF9F0` background** (`cream`), ink `#14231F` text, white cards, teal-tinted shadows.
- **Distinct on purpose:** not Swiggy orange, not Zomato red, not Blinkit yellow. We borrow
  interaction patterns, never brand colours, logos, names or artwork.
- Semantic colours stay semantic: leaf green = veg mark + paid/done; red = errors, unattended
  alert, non-veg mark; channel pills keep recognisable tints (Swiggy orange, Zomato red)
  so staff spot the source instantly — that is labelling, not our identity.
- Shape: rounded-3xl cards, pill buttons, soft shadows. Type: heavy headings, tabular numbers
  for money/qty/time so columns never jitter.

## POS patterns — adopt
- **Right billing panel (counter, desktop):** menu grid left, sticky 360px billing panel right
  (`billing-panel`) holding customer/table/source/payment + Bill button. Staff never scroll
  away from checkout mid-rush. Mobile: panel stacks below items; sticky cart bar bridges the gap.
- **KOT columns with age colour (orders):** New / Preparing / Done columns with counts.
  Card ring + waiting banner escalate by age: teal (fresh) → marigold ring (>5 min, "getting
  old") → red ring + unattended alert (>10 min new). Age is visible without reading numbers.
- **Table tiles:** big teal tile with table number on every order card — readable across the
  counter, faster than scanning text. Counter orders show "—".
- **Channel pills:** every order labelled QR / Counter / Swiggy / Zomato / Manual, colour-coded,
  plus payment pill (paid green / unpaid marigold). One glance = where it came from, is it paid.
- **>=48px touch targets everywhere:** buttons, chips, inputs, nav links, stepper (48px tall,
  48px −/+), footer links. Staff big-button mode goes larger (64px stepper, 72px bill button).
  No 40/44px exceptions — rush-hour fingers, wet hands, cheap tablets.
- **Skeleton loading, never blank:** shimmer placeholders shaped like the content (stat cards,
  menu rows) + spinner pending buttons with labels ("Billing…", "Saving…"). Page stays visible
  during server actions; double-taps are disabled while pending.
- **Stepper morph:** ADD + button morphs in place into − qty + (same spot, qty pops on change),
  submits the same `qty_<id>` field. No layout shift, no modal, 1-tap ordering.
- **Sticky cart bar:** slides up with live item count + total incl. tax, marigold "View cart"
  CTA scrolls to checkout/billing panel. Cart is always visible, total never a surprise.
- **Category chips:** sticky under header, scrollspy active = teal pill; veg/non-veg dots on
  every item; status pills for new (pulsing) / preparing (marigold) / done (green).
- **Empty states explain the next action** ("Share your QR menu and orders will land here"),
  not just "no data".
- **Micro-interactions:** tap scale .98, ADD scale .95, fade-up entry, slide-up cart;
  respects `prefers-reduced-motion`.

## POS patterns — avoid
- Dense legacy-POS tables, tiny icon buttons, training-heavy screens (the Petpooja-style
  complaint): powerful but slow to learn, error-prone at peak.
- Competitor identity: orange/red/yellow hero washes, copied logos/artwork — legal risk and
  zero brand recall of our own.
- PDF/photo menus, forced guest phone number, hidden charges: friction that kills QR ordering.
- Blank pages / silent failures during save: every action shows pending, success or exact error.
- Colour-only meaning: age/status always pair colour with text ("Waiting 12 min — unattended"),
  veg dot pairs with aria-label. Colour-blind staff must still run the counter.

## Recommendation: bottom sheet for mobile checkout (next iteration)
- On phones, tapping the sticky cart bar should open checkout as a **bottom sheet**
  (`.bottom-sheet` utility is ready in globals.css: rounded-t, safe-area padding, slide-up,
  max 88dvh, scrollable) instead of scrolling to the billing panel.
- Sheet contents: item summary, table/name, source + payment as big pill selectors,
  total incl. tax, one full-width Bill/Place-order button. Dismiss = swipe down / backdrop tap,
  cart quantities preserved.
- Why: thumb-zone, context preserved (menu still behind), matches how Indian users already
  check out in consumer apps. Keep desktop right billing panel — sheets are a mobile pattern.
- Not in v1 because the current form posts quantities + details together; the sheet needs the
  checkout fields moved into a client component without breaking the server-action contract.
  Do it as a focused change with a real-user test, not a drive-by restyle.
