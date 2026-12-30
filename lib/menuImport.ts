/**
 * Paste-menu parser: turns pasted lines into menu rows, auto-detecting
 * veg / non-veg and category.
 *
 * Supported input, one item per line:
 *   Masala Chai - 60
 *   Chicken Xacuti with Rice ₹329
 *   Fish Thali | Mains - 349        (inline category after |)
 *   Paneer Tikka (V) - 249          (explicit veg marker)
 *   Egg Curry (NV) - 219            (explicit non-veg marker)
 * Category headings apply to the lines below them:
 *   Drinks
 *   ## Breakfast
 *   [Starters]
 *   Desserts:
 * Without a heading, category is guessed from keywords in the item name
 * (chai/coffee -> Drinks, thali/biryani -> Mains, brownie -> Desserts…),
 * unless the owner typed a fallback category, which wins over guessing
 * (headings still win over the fallback).
 */

export type ParsedMenuItem = {
  name: string;
  price: number;
  category: string;
  is_veg: boolean;
};

export type ParseResult = {
  items: ParsedMenuItem[];
  /** Lines that were neither a heading nor a recognisable item. */
  skipped: number;
};

const NON_VEG =
  /\b(chicken|fish|eggs?|prawns?|shrimps?|mutton|lamb|goat|beef|pork|bacon|ham|sausages?|salami|pepperoni|meat|seafood|crab|squid|calamari|tuna|salmon|sardines?|mackerel|pomfret|surmai|bangda|kingfish|anchov(?:y|ies)|oysters?|mussels?|clams?|lobster|duck|turkey|keema|kheema|murgh?|gosht|anda|machl?i|machhi|jhinga|non[-\s]?veg(?:etarian)?)\b/i;

const EXPLICIT_NON_VEG =
  /(\(\s*(?:nv|non[-\s]?veg(?:etarian)?)\s*\)|\[\s*(?:nv|non[-\s]?veg(?:etarian)?)\s*\]|🔴|🟥)/i;
const EXPLICIT_VEG =
  /(\(\s*(?:v|veg(?:etarian)?|jain)\s*\)|\[\s*(?:v|veg(?:etarian)?|jain)\s*\]|🟢|🟩|🌱)/i;

/** Keyword -> category guesses, checked in order (specific first). */
const CATEGORY_RULES: [RegExp, string][] = [
  [/\b(chai|tea|coffee|cappuccino|latte|espresso|americano|mocha|juice|soda|shake|milkshake|smoothie|lassi|mojito|lemonade|nimbu|cold\s?drink|cola|fizz|cooler|sharbat|buttermilk|chaas|filter\s?kaapi|kaapi)\b/i, "Drinks"],
  [/\b(brownie|cake|pastry|ice\s?cream|bebinca|gulab\s?jamun|kulfi|pudding|dessert|sundae|cheesecake|tiramisu|falooda|kheer|halwa|mousse|tart)\b/i, "Desserts"],
  [/\b(poha|dosa|idli|uttapam|upma|paratha|omelette|omelet|pancakes?|waffles?|toast|breakfast|vada|medu|pongal|thepla|chilla|misal)\b/i, "Breakfast"],
  [/\b(kebab|tikka|pakora|fries|nachos|wings|rava\s?fry|starter|appetizer|bruschetta|hummus|spring\s?rolls?|cutlet|bhaji|chaat|bhel|pani\s?puri|sev\s?puri)\b/i, "Starters"],
  [/\b(samosa|sandwich|burger|maggi|bun|roll|wrap|momos?|vadapav|vada\s?pav|pav\s?bhaji|toastie|quesadilla|garlic\s?bread)\b/i, "Snacks"],
  [/\b(thali|biryani|curry|masala|dal|paneer|xacuti|rice|noodles|pasta|pizza|vindaloo|korma|sabzi|sabji|roti|naan|chapati|khichdi|pulao|fried\s?rice|hakka|manchurian|chole|rajma|kadhi|bhurji)\b/i, "Mains"],
];

const KNOWN_HEADINGS =
  /^(drinks?|beverages?|breakfast|starters?|appetizers?|snacks?|mains?|main\s?course|food|desserts?|sweets?|breads?|rice|biryani|chinese|continental|tandoor|seafood|soups?|salads?|pizza|pasta|burgers?|sandwiches|specials?|chef'?s?\s?specials?|goan|indian|south\s?indian|north\s?indian|veg|non[-\s]?veg)$/i;

function titleCase(s: string) {
  return s
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .slice(0, 60);
}

/** Returns the heading text if the line is a category heading, else null. */
function asHeading(line: string): string | null {
  const m = line.match(/^(?:#{1,6}\s*)?(?:\[\s*(.+?)\s*\]|(.+?)\s*[:\-–—]?)$/);
  if (!m) return null;
  const raw = (m[1] || m[2] || "").trim();
  if (!raw || raw.length > 40 || /\d/.test(raw)) return null;
  const marked = /^(#{1,6}\s|\[)/.test(line) || /[:\-–—]\s*$/.test(line);
  if (marked || KNOWN_HEADINGS.test(raw) || (raw === raw.toUpperCase() && /[A-Z]/.test(raw))) {
    return titleCase(raw.replace(/[:\-–—]+$/, ""));
  }
  return null;
}

function guessCategory(name: string): string | null {
  for (const [re, cat] of CATEGORY_RULES) if (re.test(name)) return cat;
  return null;
}

function detectVeg(name: string): boolean {
  if (EXPLICIT_NON_VEG.test(name)) return false;
  if (EXPLICIT_VEG.test(name)) return true;
  // "Veg Biryani" / "Pure Veg Thali" stay veg even if other words appear.
  if (/\b(?:pure\s+)?veg(?:etarian)?\b/i.test(name) && !NON_VEG.test(name.replace(/\bnon[-\s]?veg(?:etarian)?\b/gi, ""))) {
    return true;
  }
  return !NON_VEG.test(name);
}

function cleanName(name: string): string {
  return name
    .replace(EXPLICIT_NON_VEG, " ")
    .replace(EXPLICIT_VEG, " ")
    .replace(/[-–—:|]+$/, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}

export function parseMenuText(text: string, fallbackCategory = ""): ParseResult {
  const items: ParsedMenuItem[] = [];
  let skipped = 0;
  let heading: string | null = null;
  const fallback = fallbackCategory.trim().slice(0, 60);

  for (const rawLine of String(text || "").split(/\r?\n/).slice(0, 500)) {
    const line = rawLine.trim();
    if (!line) continue;

    // Item line: name [| category] [-] [₹/Rs.] price [/−]
    const m = line.match(
      /^(.+?)(?:\s*\|\s*([^|]+?))?\s*(?:[-–—:]|\s)\s*(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d{1,2})?)\s*(?:\/-)?$/i,
    );
    if (!m) {
      const h = asHeading(line);
      if (h) heading = h;
      else skipped++;
      continue;
    }
    const price = Number(m[3].replace(/,/g, ""));
    const name = cleanName(m[1]);
    if (!name || !Number.isFinite(price) || price < 0 || price > 1000000) {
      skipped++;
      continue;
    }
    const inline = m[2] ? titleCase(m[2]) : null;
    const category =
      inline || heading || fallback || guessCategory(name) || "General";
    items.push({ name, price, category, is_veg: detectVeg(m[1]) });
  }
  return { items, skipped };
}
