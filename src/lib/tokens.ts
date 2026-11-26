// Mirrors the @theme tokens in styles.css for the style guide.
export const colors = [
  { name: 'ivory', hex: '#f7f4eb', use: 'Page background' },
  { name: 'ivory-2', hex: '#efeadd', use: 'Alternate bands, quiet fills' },
  { name: 'paper', hex: '#fffdf8', use: 'Fields, cards' },
  { name: 'line', hex: '#e4dccb', use: 'Hairline dividers' },
  { name: 'line-strong', hex: '#c9bfa8', use: 'Field and chip borders' },
  { name: 'forest', hex: '#303d2e', use: 'Headings, primary buttons, summary panel' },
  { name: 'forest-deep', hex: '#20291d', use: 'Menu, dark bands, ink ground' },
  { name: 'forest-soft', hex: '#4b5a42', use: 'Secondary dark fills' },
  { name: 'olive', hex: '#586344', use: 'Statement band, secondary accents' },
  { name: 'olive-soft', hex: '#6f7a5a', use: 'Quiet olive details' },
  { name: 'sage', hex: '#dde3cf', use: 'Pairing badges' },
  { name: 'citrus', hex: '#d8b75a', use: 'Accent rules, display italic, dots' },
  { name: 'citrus-light', hex: '#e6cd8c', use: 'Display accents on dark' },
  { name: 'citrus-soft', hex: '#f2e7c6', use: 'Badges, quiet citrus fills' },
  { name: 'citrus-wash', hex: '#f7f1e0', use: 'Warm section wash' },
  { name: 'terracotta', hex: '#b87555', use: 'Secondary buttons, marks' },
  { name: 'terracotta-text', hex: '#8a5034', use: 'Small accent text on ivory (AA)' },
  { name: 'ink', hex: '#2c2b23', use: 'Body text' },
  { name: 'muted', hex: '#6c6859', use: 'Secondary text' },
  { name: 'on-dark', hex: '#f7f4eb', use: 'Text on forest and olive' },
  { name: 'on-dark-muted', hex: '#c8c8b4', use: 'Secondary text on forest' },
  { name: 'success', hex: '#4f6b45', use: 'In stock, confirmations' },
  { name: 'danger', hex: '#a3472f', use: 'Errors, sold out' },
]
export const typeScale = [
  { name: 'display', size: '88 / 0.95 Cormorant', cls: 'font-serif text-[88px] leading-[0.95] text-forest', sample: 'Slow living' },
  { name: 'h1', size: '68 / 1.02 Cormorant', cls: 'font-serif text-[68px] leading-[1.02] text-forest', sample: 'The SOLEA pantry' },
  { name: 'h2', size: '52 / 1.05 Cormorant', cls: 'font-serif text-[52px] leading-[1.05] text-forest', sample: 'Rooted in nature' },
  { name: 'h3', size: '30 / 1.2 Cormorant', cls: 'font-serif text-[30px] text-forest', sample: 'Order summary' },
  { name: 'kind', size: '20 italic Cormorant', cls: 'font-serif text-[20px] italic text-terracotta-text', sample: 'Whole orange, thinly sliced' },
  { name: 'lead', size: '18 / 1.65 DM Sans', cls: 'text-[18px] leading-relaxed text-muted', sample: 'Good food deserves time, care and ingredients worth celebrating.' },
  { name: 'body', size: '15 / 1.6 DM Sans', cls: 'text-[15px] text-ink', sample: 'Oranges, cane sugar, lemon juice.' },
  { name: 'overline', size: '11 semibold, 0.24em caps', cls: 'overline text-terracotta-text', sample: 'The collection' },
]
export const spacing = [4, 8, 12, 16, 20, 24, 32, 40, 56, 80, 128]
export const radii = [
  { name: 'field', value: '2px' },
  { name: 'card', value: '2px' },
  { name: 'panel', value: '2px' },
  { name: 'arch', value: '0' },
  { name: 'control', value: '2px' },
]
export const shadows = [
  { name: 'pill', cls: 'shadow-pill' },
  { name: 'card', cls: 'shadow-card' },
  { name: 'jar', cls: 'shadow-jar' },
  { name: 'drawer', cls: 'shadow-drawer' },
]
export const motionTokens = [
  { name: 'bob', cls: 'animate-bob', detail: '7s ease-in-out loop, featured jars' },
  { name: 'rise', cls: 'animate-rise', detail: '0.8s ease-out-soft, entries on scroll' },
  { name: 'fade', cls: 'animate-fade', detail: '0.5s ease-out, hero product swap' },
  { name: 'pulse-dot', cls: 'animate-pulse-dot', detail: '2.2s loop, live dots' },
  { name: 'spring', cls: 'animate-rise', detail: 'soft spring: featured panel' },
]
