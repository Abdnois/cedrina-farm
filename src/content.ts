// Every string, price and piece of seed data for SOLEA.
// Edit here first; the pages only lay this out.

/** All imagery routes through this one helper. Swap the files in
 *  public/images (same names) for real photography, or point IMAGE_BASE at a CDN. */
const IMAGE_BASE = '/images'
export const img = (name: string) => `${IMAGE_BASE}/${name}.webp`

export const brand = {
  name: 'SOLEA',
  word: 'SOLEA',
  tagline: 'The Art of Slow Living.',
  place: 'Val di Noto, south-eastern Sicily',
  email: 'hello@solea.studio',
  phone: '+39 0000 000 000',
  founded: 2014,
}

export type Currency = 'EUR' | 'USD'
export const currencies: { id: Currency; symbol: string; label: string; rate: number }[] = [
  { id: 'EUR', symbol: '€', label: 'Prices in euro', rate: 1 },
  { id: 'USD', symbol: '$', label: 'Prices in US dollars', rate: 1.09 },
]

export const nav = [
  { to: '/shop', label: 'The collection', note: 'Preserves, pestos, citrus' },
  { to: '/farm', label: 'Our story', note: 'A grove in Sicily' },
  { to: '/bag', label: 'Your bag', note: 'Basket and checkout' },
]

export type Category = 'Preserves' | 'Citrus' | 'Pesto' | 'Pantry'
export const categories: { id: Category; title: string; blurb: string; image: string; tint: string }[] = [
  { id: 'Preserves', title: 'Artisan Preserves', blurb: 'Fruit, cane sugar and patience. Nothing else.', image: 'jar-arance', tint: '#f3e3c4' },
  { id: 'Citrus', title: 'Citrus Collection', blurb: 'Lemons and oranges, picked with their leaves on.', image: 'box-citrus', tint: '#f1e3c6' },
  { id: 'Pesto', title: 'Mediterranean Pesto', blurb: 'Ground by stone, in small batches, never heated.', image: 'jar-smeraldo', tint: '#dfe5d4' },
  { id: 'Pantry', title: 'Pantry Essentials', blurb: 'The jars that keep the table generous.', image: 'jar-caponata', tint: '#e6ded2' },
]

export type Size = { id: string; label: string; price: number }
export type Product = {
  slug: string
  name: string
  kind: string
  category: Category
  image: string
  /** Width / height of the cut-out image. */
  aspect: number
  /** Where the printed name sits on the jar label (percent from the top). */
  label?: { y: number; color: string }
  /** Label colour, used for tiles behind the jar. */
  tint: string
  /** Text colour that passes AA on the tint. */
  tintInk: string
  ring: string
  sizes: Size[]
  short: string
  description: string
  ingredients: string
  pairings: string[]
  badges: string[]
  season: string
}

export const products: Product[] = [
  {
    slug: 'smeraldo',
    aspect: 0.539,
    label: { y: 72, color: '#f6ece2' },
    name: 'Wild Herb Pesto',
    kind: 'Basil, fennel & almond',
    category: 'Pesto',
    image: 'jar-smeraldo',
    tint: '#dfe5d4',
    tintInk: '#33402a',
    ring: 'WILD HERB · GROUND BY STONE · ',
    sizes: [
      { id: '190', label: '190 g jar', price: 12.5 },
      { id: '3x190', label: 'Three jars', price: 33 },
    ],
    short: 'Young basil, wild fennel and toasted almond, ground slowly with olive oil.',
    description:
      'Our house pesto. Basil from the kitchen garden is pounded with wild fennel gathered along the terrace walls, then loosened with our own olive oil and a little lemon zest. Green, fragrant and deliberately unpasteurised.',
    ingredients: 'Basil 48%, extra virgin olive oil, almonds, wild fennel, pecorino (milk), lemon zest, sea salt.',
    pairings: ['Trofie pasta', 'Grilled fish', 'Warm bread'],
    badges: ['Signature', 'Vegetarian'],
    season: 'Made from April to October',
  },
  {
    slug: 'gelsi-neri',
    aspect: 0.564,
    label: { y: 55, color: '#ffffff' },
    name: 'Wild Mulberry Preserve',
    kind: 'Black mulberry & lemon',
    category: 'Preserves',
    image: 'jar-gelsi',
    tint: '#e5ded2',
    tintInk: '#463a2c',
    ring: 'MULBERRY · PICKED AT DAWN · ',
    sizes: [
      { id: '240', label: '240 g jar', price: 10.5 },
      { id: '3x240', label: 'Three jars', price: 27 },
    ],
    short: 'Dark mulberries from an old tree, cooked within hours of picking.',
    description:
      'The mulberry tree at the edge of the grove is older than the house. Its fruit is picked in the cool of the morning and cooked the same day with cane sugar and a squeeze of lemon. Deep, tart and barely set.',
    ingredients: 'Black mulberries 72%, cane sugar, lemon juice.',
    pairings: ['Ricotta on toast', 'Aged pecorino', 'Almond cake'],
    badges: ['Extra fruit', 'Vegan'],
    season: 'Picked in June',
  },
  {
    slug: 'arance-a-fette',
    aspect: 0.501,
    label: { y: 56, color: '#ffffff' },
    name: 'Golden Citrus Marmalade',
    kind: 'Whole orange, thinly sliced',
    category: 'Preserves',
    image: 'jar-arance',
    tint: '#f3e3c4',
    tintInk: '#5a4020',
    ring: 'GOLDEN CITRUS · WHOLE SLICES · ',
    sizes: [
      { id: '240', label: '240 g jar', price: 9.5 },
      { id: '3x240', label: 'Three jars', price: 24.5 },
    ],
    short: 'Winter oranges sliced whole and simmered until the peel turns to glass.',
    description:
      'Whole oranges are sliced paper-thin and cooked slowly in their own juice, peel and all. Less sweet than most marmalades, with the gentle bitterness of the pith left in. A winter jar for buttered toast.',
    ingredients: 'Oranges 66%, cane sugar, lemon juice.',
    pairings: ['Sourdough and butter', 'Olive oil cake', 'Dark chocolate'],
    badges: ['Organic', 'Vegan'],
    season: 'Picked in January',
  },
  {
    slug: 'pesto-rosso',
    aspect: 0.569,
    label: { y: 66, color: '#ffffff' },
    name: 'Sun-Dried Tomato Pesto',
    kind: 'Tomato, almond & chilli',
    category: 'Pesto',
    image: 'jar-rosso',
    tint: '#eed8cd',
    tintInk: '#5b2f22',
    ring: 'SUN-DRIED · SLOW ROASTED · ',
    sizes: [
      { id: '190', label: '190 g jar', price: 11 },
      { id: '3x190', label: 'Three jars', price: 29 },
    ],
    short: 'Tomatoes dried on wooden racks, pounded with almond and a little chilli.',
    description:
      'Tomatoes are halved and dried on racks in the August sun, then pounded with toasted almonds, basil and one small chilli from the garden. Sweet, smoky and warm rather than hot. Spoon it over roast vegetables.',
    ingredients: 'Sun-dried tomatoes 46%, extra virgin olive oil, almonds, basil, garlic, chilli, sea salt.',
    pairings: ['Bruschetta', 'Roast aubergine', 'Burrata'],
    badges: ['Vegan', 'Small batch'],
    season: 'Made from August to December',
  },
  {
    slug: 'limone',
    aspect: 0.556,
    label: { y: 55, color: '#5c1724' },
    name: 'Sun-Kissed Lemon Preserve',
    kind: 'Fine-shred lemon marmalade',
    category: 'Preserves',
    image: 'jar-limone',
    tint: '#f4e9bd',
    tintInk: '#4f420f',
    ring: 'SUN-KISSED · WHOLE LEMON · ',
    sizes: [
      { id: '240', label: '240 g jar', price: 9.5 },
      { id: '3x240', label: 'Three jars', price: 24.5 },
    ],
    short: 'Unwaxed lemons cut into fine shreds and set with their own pectin.',
    description:
      'The lemons that gave SOLEA its name. Unwaxed, cut into fine shreds and cooked with cane sugar until just set. Bright and sharp enough for yoghurt, gentle enough for a breakfast croissant.',
    ingredients: 'Lemons 62%, cane sugar.',
    pairings: ['Greek yoghurt', 'Shortbread', 'Roast chicken'],
    badges: ['Organic', 'Vegan'],
    season: 'Picked in March',
  },
  {
    slug: 'basilico',
    aspect: 0.562,
    label: { y: 55, color: '#f6ece2' },
    name: 'Genovese Basil Pesto',
    kind: 'Basil, pine nut & pecorino',
    category: 'Pesto',
    image: 'jar-basilico',
    tint: '#dbe4d2',
    tintInk: '#2f4426',
    ring: 'GENOVESE · PICKED BY HAND · ',
    sizes: [
      { id: '190', label: '190 g jar', price: 10.5 },
      { id: '3x190', label: 'Three jars', price: 28 },
    ],
    short: 'Basil picked young, pounded with pine nuts and aged pecorino.',
    description:
      'The classic, made the long way. Basil is picked before it flowers and pounded with pine nuts, garlic and aged pecorino. No heat, no fillers, nothing to mask the leaf. Stir it into linguine with a little pasta water.',
    ingredients: 'Basil 52%, extra virgin olive oil, pine nuts, pecorino (milk), garlic, sea salt.',
    pairings: ['Linguine', 'Minestrone', 'Tomato salad'],
    badges: ['Vegetarian', 'Signature'],
    season: 'Made from June to September',
  },
  {
    slug: 'caponata',
    aspect: 0.526,
    label: { y: 53, color: '#f6ece2' },
    name: 'Mediterranean Olive Blend',
    kind: 'Aubergine, olive & caper',
    category: 'Pantry',
    image: 'jar-caponata',
    tint: '#e6ded2',
    tintInk: '#463528',
    ring: 'OLIVE BLEND · AGRODOLCE · ',
    sizes: [
      { id: '280', label: '280 g jar', price: 11.5 },
      { id: '3x280', label: 'Three jars', price: 30 },
    ],
    short: 'Aubergine, celery and green olives in a soft agrodolce.',
    description:
      'Nonna Elena’s caponata, more olive than aubergine. Everything is fried separately in olive oil, then brought together with capers, celery and a splash of red wine vinegar. It is better on the second day, so we let every jar rest before it leaves.',
    ingredients: 'Aubergine 42%, green olives 18%, tomato, celery, olive oil, capers, onion, wine vinegar, sugar, sea salt.',
    pairings: ['Crusty bread', 'Grilled lamb', 'An antipasto board'],
    badges: ['Family recipe', 'Vegan'],
    season: 'Made from July to October',
  },
  {
    slug: 'fichi-e-noci',
    aspect: 0.553,
    label: { y: 54, color: '#fff6e6' },
    name: 'Fig & Walnut Preserve',
    kind: 'Late-summer fig & toasted walnut',
    category: 'Preserves',
    image: 'jar-fichi',
    tint: '#eddfc2',
    tintInk: '#4b3a1d',
    ring: 'FIG & WALNUT · LATE SUMMER · ',
    sizes: [
      { id: '240', label: '240 g jar', price: 10.5 },
      { id: '3x240', label: 'Three jars', price: 27 },
    ],
    short: 'Purple figs cooked slowly with walnut and a little bay.',
    description:
      'Figs from the dry terrace are cooked down with walnuts and one bay leaf until thick and dark. Barely sweet, with the tannin of the skins left intact. The jar we reach for when there is cheese on the table.',
    ingredients: 'Figs 62%, cane sugar, walnuts 8%, lemon juice, bay leaf.',
    pairings: ['Pecorino', 'Ricotta crostini', 'Roast pork'],
    badges: ['Vegan', 'Extra fruit'],
    season: 'Picked in September',
  },
  {
    slug: 'citrus-crate',
    aspect: 1.161,
    name: 'The Citrus Crate',
    kind: 'Lemons & oranges, leaves on',
    category: 'Citrus',
    image: 'box-citrus',
    tint: '#f1e3c6',
    tintInk: '#553c1c',
    ring: 'AGRUMI · PICKED TO ORDER · ',
    sizes: [
      { id: '3kg', label: '3 kg crate', price: 29 },
      { id: '5kg', label: '5 kg crate', price: 44 },
    ],
    short: 'Unwaxed lemons and oranges, picked the morning the crate ships.',
    description:
      'A wooden crate of lemons and oranges from the lower terraces, picked the morning it leaves and packed with their leaves on. The peel is untreated, so zest freely. Quantities follow the season.',
    ingredients: 'Unwaxed lemons and oranges, untreated after harvest.',
    pairings: ['Fresh juice', 'Salt-cured lemons', 'Your own marmalade'],
    badges: ['Organic', 'In season'],
    season: 'November to April',
  },
  {
    slug: 'sanguinelle',
    aspect: 1.122,
    name: 'Blood Orange Crate',
    kind: 'Crimson-fleshed, short season',
    category: 'Citrus',
    image: 'box-sanguinelle',
    tint: '#edd2c7',
    tintInk: '#59291c',
    ring: 'SANGUINELLE · CRIMSON FLESH · ',
    sizes: [
      { id: '3kg', label: '3 kg crate', price: 32 },
      { id: '5kg', label: '5 kg crate', price: 48 },
    ],
    short: 'Blood oranges at their deepest red, for a few weeks only.',
    description:
      'Cold nights on the hill turn our blood oranges crimson. We pick them only in their best weeks, when the flesh is dark and the juice tastes faintly of raspberries. A short, bright season.',
    ingredients: 'Unwaxed blood oranges, untreated after harvest.',
    pairings: ['Fennel salad', 'Breakfast juice', 'Campari spritz'],
    badges: ['Limited', 'Organic'],
    season: 'January to March',
  },
]

/** The hero's featured product order. */
export const heroOrder = ['smeraldo', 'gelsi-neri', 'pesto-rosso', 'limone', 'basilico', 'caponata', 'fichi-e-noci', 'arance-a-fette']

export const home = {
  hero: {
    eyebrow: 'Mediterranean pantry · Since 2014',
    title: 'A little taste of',
    titleAccent: 'the Mediterranean.',
    body: 'Slow-made preserves, pestos and sun-ripened citrus, gathered from small groves and family kitchens.',
    primary: 'Explore the collection',
    secondary: 'Our story',
    scroll: 'Scroll to discover',
    featured: 'In the pantry now',
    note: 'Small batch · Sicily',
  },
  statement: {
    eyebrow: 'Our philosophy',
    lead: 'Good food deserves time, care, and ingredients worth celebrating.',
    accent: 'time',
    body: 'From sunlit groves to thoughtfully prepared pantry essentials, every detail begins with a love for simple, honest flavours. We make a small number of things, and we make them properly.',
  },
  bestsellers: { eyebrow: 'Most loved', title: 'The pantry table', cta: 'See the full collection' },
  categories: { eyebrow: 'The collection', title: 'Four shelves, one Mediterranean pantry' },
  story: {
    eyebrow: 'Our story',
    title: 'Rooted in nature. Inspired by tradition.',
    body: 'SOLEA began with a kitchen table, a few crates of lemons and a family habit of making more than we could eat. Everything we sell is still made in the same small atelier, from fruit grown on the same hillside.',
    cta: 'Read our story',
  },
  promises: [
    { title: 'Grown close by', body: 'Citrus, figs and herbs from groves we know by name.' },
    { title: 'Made by hand', body: 'Cooked in small batches, 60 jars at a time.' },
    { title: 'Nothing unnecessary', body: 'No colourings, no thickeners, no shortcuts.' },
    { title: 'Sent with care', body: 'Packed by hand and shipped within two days.' },
  ],
}

export const farm = {
  eyebrow: 'Our story',
  title: 'A pantry shaped by the Mediterranean',
  intro:
    'SOLEA is a small kitchen in the Val di Noto, on a south-facing hillside of dry stone walls, olive trees and citrus. We cook what the season gives us, in quantities that let us pay attention.',
  timeline: [
    { year: '2014', title: 'A kitchen table', body: 'Elena and Matteo begin making marmalade from a crate of unwaxed lemons, for friends and the Saturday market.' },
    { year: '2017', title: 'The lower grove', body: 'They take on the lease of a neglected citrus grove and spend a year rebuilding its walls and irrigation.' },
    { year: '2020', title: 'The atelier', body: 'An old olive store becomes the kitchen. The copper pans arrive, and with them the first proper batches.' },
    { year: '2023', title: 'Organic, all the way', body: 'The grove is certified organic. Sprays are replaced with ladybirds, hens and a great deal of patience.' },
    { year: 'Today', title: 'Still small', body: 'Two people, one kitchen, sixty jars at a time. Every label is written down with the day it was made.' },
  ],
  stats: [
    { value: '12', label: 'hectares of grove' },
    { value: '1,400', label: 'citrus trees' },
    { value: '60', label: 'jars per batch' },
    { value: '0', label: 'additives' },
  ],
  seasonsTitle: 'What the grove gives',
  seasons: [
    { month: 'Jan', crop: 'Oranges, blood oranges' },
    { month: 'Mar', crop: 'Lemons, wild fennel' },
    { month: 'Jun', crop: 'Mulberries' },
    { month: 'Jul', crop: 'Basil' },
    { month: 'Aug', crop: 'Tomatoes, aubergines' },
    { month: 'Sep', crop: 'Figs, almonds' },
    { month: 'Nov', crop: 'Olives, first citrus' },
  ],
  kitchenTitle: 'The atelier',
  kitchenBody:
    'The kitchen is a converted olive store at the bottom of the hill. We cook in copper pans, sixty jars at a time, and write the day of making on every batch card. Visitors are welcome on Saturday mornings from April to October, by arrangement.',
  visitCta: 'Arrange a visit',
}


export const shop = {
  eyebrow: 'The collection',
  title: 'The SOLEA pantry',
  intro: 'Preserves, pestos and fresh citrus, cooked and packed by hand in small batches.',
  searchLabel: 'Search the pantry',
  searchPlaceholder: 'Lemon, fig, basil…',
  all: 'Everything',
  sortLabel: 'Sort by',
  sorts: [
    { id: 'featured', label: 'Featured' },
    { id: 'price-asc', label: 'Price, low to high' },
    { id: 'price-desc', label: 'Price, high to low' },
    { id: 'name', label: 'Name' },
  ],
  empty: { title: 'Nothing on this shelf', body: 'Try another word or clear the filters.', cta: 'Clear filters' },
  stockError: 'We could not check stock just now. Everything is shown as available.',
}

export const productPage = {
  add: 'Add to bag',
  added: 'Added to bag',
  soldOut: 'Sold out',
  lowStock: (n: number) => `Only ${n} left this batch`,
  inStock: 'In stock, ships in 2 days',
  checking: 'Checking stock…',
  sizes: 'Size',
  quantity: 'Quantity',
  ingredients: 'Ingredients',
  pairings: 'Good with',
  related: 'From the same shelf',
  notFound: 'We could not find that jar.',
}

export const bag = {
  title: 'Your bag',
  empty: { title: 'Your bag is empty', body: 'The pantry is full, though.', cta: 'Visit the pantry' },
  summary: 'Order summary',
  subtotal: 'Subtotal',
  shipping: 'Delivery',
  discount: 'Discount',
  total: 'Total',
  free: 'Free',
  freeOver: 70,
  freeNote: (left: string) => `Add ${left} more for complimentary delivery`,
  freeDone: 'You have complimentary delivery',
  promoLabel: 'Promo code',
  promoHint: 'Try SOLEA10',
  promoApply: 'Apply',
  shippingOptions: [
    { id: 'standard', label: 'Standard, 3–5 days', price: 7.5 },
    { id: 'express', label: 'Express, 1–2 days', price: 14 },
    { id: 'pickup', label: 'Collect from the atelier', price: 0 },
  ],
  detailsTitle: 'Delivery details',
  fields: { name: 'Full name', email: 'Email', address: 'Street address', city: 'Town or city', postcode: 'Postcode', country: 'Country', note: 'Gift note (optional)' },
  countries: ['Italy', 'France', 'Germany', 'Spain', 'Netherlands', 'Belgium', 'Austria', 'United Kingdom', 'United States'],
  place: 'Place order',
  demo: 'This is a demo checkout. No payment is taken.',
}

export const order = {
  title: 'Grazie!',
  body: 'Your order is in. We will pack it by hand and email you when it leaves the atelier.',
  reference: 'Order reference',
  missing: 'We could not find that order on this device.',
  again: 'Keep browsing',
  history: 'Earlier orders on this device',
}

export const newsletter = {
  eyebrow: 'Letters from the grove',
  title: 'A note, once a season.',
  body: 'What is ripe, what is new in the pantry, and a note worth keeping.',
  placeholder: 'Your email',
  cta: 'Subscribe',
  done: 'Thank you. The next letter goes out with the first oranges.',
}

export const notFound = {
  eyebrow: '404',
  title: 'This path leads away from the grove',
  body: 'The page you were looking for is not here. Perhaps it was eaten.',
  cta: 'Back to SOLEA',
}
