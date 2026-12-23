const fs = require('fs');
const path = require('path');

const catDir = path.resolve(__dirname, '../../uploads/categories');
const prodDir = path.resolve(__dirname, '../../uploads/products');
fs.mkdirSync(catDir, { recursive: true });
fs.mkdirSync(prodDir, { recursive: true });

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const categories = [
  { slug: 'fruits-vegetables', name: 'Fruits & Veg', bg1: '#ECFDF5', bg2: '#A7F3D0', accent: '#16A34A', emoji: '🥭' },
  { slug: 'dairy-bread-eggs', name: 'Dairy & Eggs', bg1: '#FEFCE8', bg2: '#FDE68A', accent: '#D97706', emoji: '🥛' },
  { slug: 'snacks-munchies', name: 'Snacks', bg1: '#FFF7ED', bg2: '#FDBA74', accent: '#EA580C', emoji: '🍿' },
  { slug: 'cold-drinks-juices', name: 'Cold Drinks', bg1: '#EFF6FF', bg2: '#93C5FD', accent: '#2563EB', emoji: '🧃' },
  { slug: 'breakfast-instant-food', name: 'Breakfast', bg1: '#FEF2F2', bg2: '#FCA5A5', accent: '#DC2626', emoji: '🥣' },
  { slug: 'bakery-biscuits', name: 'Bakery', bg1: '#FFFBEB', bg2: '#FCD34D', accent: '#B45309', emoji: '🥐' },
  { slug: 'atta-rice-dal', name: 'Atta & Dal', bg1: '#FEFCE8', bg2: '#FDE047', accent: '#A16207', emoji: '🌾' },
  { slug: 'masala-dry-fruits', name: 'Masala & Nuts', bg1: '#FFF7ED', bg2: '#FDBA74', accent: '#C2410C', emoji: '🌰' },
  { slug: 'personal-care', name: 'Personal Care', bg1: '#EEF2FF', bg2: '#C7D2FE', accent: '#4F46E5', emoji: '🧴' },
  { slug: 'household-essentials', name: 'Household', bg1: '#F0F9FF', bg2: '#7DD3FC', accent: '#0284C7', emoji: '🧼' },
  { slug: 'baby-care', name: 'Baby Care', bg1: '#FDF2F8', bg2: '#FBCFE8', accent: '#DB2777', emoji: '🍼' },
  { slug: 'pet-care', name: 'Pet Care', bg1: '#ECFDF5', bg2: '#6EE7B7', accent: '#059669', emoji: '🐾' },
];

for (const c of categories) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
  <defs>
    <linearGradient id="g-${c.slug}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c.bg1}"/>
      <stop offset="100%" stop-color="${c.bg2}"/>
    </linearGradient>
    <filter id="sh-${c.slug}" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="${c.accent}" flood-opacity="0.18"/>
    </filter>
  </defs>
  <rect width="240" height="240" rx="36" fill="url(#g-${c.slug})"/>
  <circle cx="195" cy="48" r="34" fill="#FFFFFF" fill-opacity="0.45"/>
  <circle cx="40" cy="195" r="28" fill="#FFFFFF" fill-opacity="0.35"/>
  <circle cx="120" cy="112" r="64" fill="#FFFFFF" fill-opacity="0.88" filter="url(#sh-${c.slug})"/>
  <text x="120" y="133" font-size="68" text-anchor="middle" font-family="Segoe UI Emoji, Apple Color Emoji, Noto Color Emoji, sans-serif">${c.emoji}</text>
  <rect x="44" y="188" width="152" height="28" rx="14" fill="#111111" fill-opacity="0.88"/>
  <text x="120" y="206" font-size="13" font-weight="700" fill="#FFFFFF" text-anchor="middle" font-family="Inter, Segoe UI, Arial, sans-serif">${esc(c.name)}</text>
</svg>`;
  fs.writeFileSync(path.join(catDir, `${c.slug}.svg`), svg, 'utf8');
}

const products = [
  ['fresh-alphonso-mangoes', 'FreshHarvest', '1 kg', '🥭', '#FEF3C7', '#F59E0B', 'FRESH'],
  ['organic-red-tomatoes', 'FarmRoots', '500 g', '🍅', '#FEE2E2', '#DC2626', 'ORGANIC'],
  ['robusta-bananas', 'FreshHarvest', '6 pcs', '🍌', '#FEF9C3', '#CA8A04', 'FARM FRESH'],
  ['baby-spinach-leaves', 'GreenCrate', '250 g', '🥬', '#DCFCE7', '#16A34A', 'WASHED'],
  ['crisp-shimla-apples', 'OrchardGold', '500 g', '🍎', '#FFE4E6', '#E11D48', 'CRISP'],

  ['amul-taaza-toned-milk', 'Amul', '1 L', '🥛', '#DBEAFE', '#1D4ED8', 'TONED'],
  ['amul-malai-fresh-paneer', 'Amul', '200 g', '🧀', '#FEF9C3', '#D97706', 'SOFT'],
  ['farm-fresh-brown-eggs', 'Eggoz', '12 pcs', '🥚', '#FFEDD5', '#C2410C', 'OMEGA-3'],
  ['whole-wheat-sandwich-bread', 'Modern Bake', '400 g', '🍞', '#FEF3C7', '#B45309', '100% ATTA'],
  ['greek-style-natural-curd', 'Epigamia', '400 g', '🥣', '#E0F2FE', '#0284C7', 'PROTEIN'],

  ['salted-kettle-potato-chips', 'CrunchCo', '150 g', '🥔', '#FEF08A', '#CA8A04', 'KETTLE'],
  ['peri-peri-roasted-makhana', 'NutriPop', '80 g', '🍿', '#FFEDD5', '#EA580C', 'ROASTED'],
  ['bikaneri-bhujia-sev', 'Haldirams', '400 g', '🥨', '#FEE2E2', '#B91C1C', 'CLASSIC'],
  ['nacho-cheese-tortilla-chips', 'Cornitos', '150 g', '🌮', '#FEF3C7', '#D97706', 'CHEESY'],
  ['classic-salted-peanuts', 'Haldirams', '200 g', '🥜', '#FDE68A', '#92400E', 'CRUNCHY'],

  ['cold-pressed-valencia-orange-juice', 'RawPress', '1 L', '🍊', '#FFEDD5', '#EA580C', 'RAW 100%'],
  ['tender-coconut-water', 'PaperBoat', '4x200ml', '🥥', '#DCFCE7', '#059669', 'NATURAL'],
  ['sparkling-classic-cola', 'Coca-Cola', '750 ml', '🥤', '#FEE2E2', '#DC2626', 'CHILLED'],
  ['peach-iced-tea', 'Lipton', '500 ml', '🍑', '#FFEDD5', '#F97316', 'ICED TEA'],
  ['nitro-cold-brew-coffee-can', 'SleepyOwl', '250 ml', '☕', '#E5E7EB', '#111827', 'COLD BREW'],

  ['rolled-gluten-free-oats', 'Quaker', '1 kg', '🌾', '#FEF3C7', '#A16207', 'WHOLE'],
  ['masala-instant-noodles-pack', 'Maggi', '420 g', '🍜', '#FEF08A', '#D97706', '6 PACK'],
  ['crunchy-peanut-butter', 'Pintola', '510 g', '🥜', '#FDE68A', '#92400E', 'PROTEIN'],
  ['almond-honey-granola', 'TrueElements', '400 g', '🍯', '#FFEDD5', '#B45309', 'BAKED'],
  ['instant-poha-cup', 'MTR', '2x60g', '🍲', '#DCFCE7', '#15803D', '3 MIN'],

  ['belgian-choco-chip-cookies', 'BakeryCraft', '200 g', '🍪', '#FDE68A', '#78350F', 'CHOCO'],
  ['artisan-butter-croissants', 'OvenFresh', '2 pcs', '🥐', '#FEF3C7', '#B45309', 'BUTTERY'],
  ['digestive-high-fibre-biscuits', 'Britannia', '400 g', '🍘', '#FEF9C3', '#A16207', 'FIBRE'],
  ['cardamom-elaichi-rusk', 'Britannia', '300 g', '🥖', '#FFEDD5', '#C2410C', 'TOASTED'],
  ['garlic-herb-multigrain-lavash', 'OvenFresh', '120 g', '🫓', '#ECFDF5', '#047857', 'HERB'],

  ['chakki-fresh-whole-wheat-atta', 'Aashirvaad', '5 kg', '🌾', '#FEF3C7', '#B45309', 'SHARBATI'],
  ['royal-aged-basmati-rice', 'India Gate', '1 kg', '🍚', '#E0F2FE', '#0369A1', 'AGED 2Y'],
  ['unpolished-toor-dal', 'Tata Sampann', '1 kg', '🫘', '#FEF9C3', '#CA8A04', 'UNPOLISHED'],
  ['organic-moong-dal-yellow', '24 Mantra', '500 g', '🥣', '#ECFDF5', '#15803D', 'ORGANIC'],
  ['sona-masoori-steam-rice', 'Daawat', '5 kg', '🍚', '#F3F4F6', '#374151', 'STEAM'],

  ['california-raw-almonds', 'Happilo', '500 g', '🌰', '#FFEDD5', '#9A3412', 'PREMIUM'],
  ['whole-w240-cashews', 'Happilo', '250 g', '🥜', '#FEF3C7', '#A16207', 'W240'],
  ['lakadong-turmeric-powder', 'Tata Sampann', '200 g', '✨', '#FEF08A', '#CA8A04', 'PURE'],
  ['kashmiri-red-chilli-powder', 'Everest', '200 g', '🌶️', '#FEE2E2', '#B91C1C', 'VIBRANT'],
  ['royal-garam-masala-blend', 'MDH', '100 g', '🫙', '#FFEDD5', '#9A3412', 'AROMATIC'],

  ['vitamin-c-hydrating-face-wash', 'Minimalist', '100 ml', '🧴', '#FEF9C3', '#CA8A04', 'VITAMIN C'],
  ['onion-keratin-shampoo', 'Mamaearth', '250 ml', '🧴', '#FCE7F3', '#BE185D', 'KERATIN'],
  ['total-care-mint-toothpaste', 'Colgate', '200 g', '🪥', '#E0F2FE', '#0284C7', 'MINT'],
  ['shea-butter-body-lotion', 'Nivea', '400 ml', '💧', '#DBEAFE', '#1E40AF', '48H CARE'],
  ['lavender-refreshing-body-wash', 'Dove', '250 ml', '🫧', '#F3E8FF', '#7E22CE', 'LAVENDER'],

  ['matic-front-load-liquid-detergent', 'Surf Excel', '2 L', '🧺', '#DBEAFE', '#1D4ED8', 'MATIC'],
  ['lemon-dishwash-gel-bottle', 'Vim', '750 ml', '🍋', '#FEF9C3', '#65A30D', 'LEMON'],
  ['ultra-soft-kitchen-towels', 'Origami', '4 Rolls', '🧻', '#F0F9FF', '#0369A1', '2-PLY'],
  ['citrus-floor-disinfectant', 'Lizol', '1 L', '✨', '#DCFCE7', '#15803D', '99.9%'],
  ['biodegradable-garbage-bags', 'Shalimar', '30 Bags', '♻️', '#D1FAE5', '#047857', 'ECO'],

  ['ultra-soft-diaper-pants-m', 'Pampers', '50 pcs', '👶', '#E0F2FE', '#0284C7', '12H DRY'],
  ['pure-water-baby-wipes', 'MotherSparsh', '72 pcs', '💧', '#FCE7F3', '#DB2777', '99% WATER'],
  ['gentle-tear-free-baby-wash', 'Sebamed', '200 ml', '🛁', '#EFF6FF', '#2563EB', 'pH 5.5'],
  ['organic-apple-oats-baby-cereal', 'Cerelac', '300 g', '🍼', '#FEF3C7', '#D97706', 'STAGE 2'],
  ['soothing-baby-rash-cream', 'Himalaya', '100 g', '🌿', '#ECFDF5', '#059669', 'GENTLE'],

  ['adult-dog-chicken-rice-food', 'Pedigree', '1.2 kg', '🐶', '#FEF3C7', '#B45309', 'PROTEIN'],
  ['ocean-fish-cat-dry-food', 'Whiskas', '1.2 kg', '🐱', '#F3E8FF', '#7E22CE', 'OMEGA'],
  ['peanut-butter-dog-dental-chews', 'Drools', '180 g', '🦴', '#FFEDD5', '#C2410C', 'DENTAL'],
  ['clumping-bentonite-cat-litter', 'PurePet', '5 kg', '🐾', '#E0F2FE', '#0369A1', 'ODOUR LOCK'],
  ['oatmeal-anti-itch-pet-shampoo', 'CaptainZack', '200 ml', '🫧', '#DCFCE7', '#059669', 'SOOTHING'],
];

for (const [slug, brand, unit, emoji, bg, accent, badge] of products) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320" width="320" height="320">
  <defs>
    <radialGradient id="rg-${slug}" cx="50%" cy="42%" r="60%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="${bg}"/>
    </radialGradient>
    <filter id="ps-${slug}" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="${accent}" flood-opacity="0.18"/>
    </filter>
  </defs>
  <rect width="320" height="320" rx="28" fill="url(#rg-${slug})"/>
  <circle cx="272" cy="54" r="46" fill="${accent}" fill-opacity="0.08"/>
  <circle cx="48" cy="272" r="52" fill="${accent}" fill-opacity="0.07"/>
  <!-- Top brand pill -->
  <rect x="20" y="20" width="${Math.max(84, brand.length * 8.5 + 24)}" height="28" rx="14" fill="#FFFFFF" stroke="${accent}" stroke-opacity="0.25" stroke-width="1.5"/>
  <text x="${20 + Math.max(84, brand.length * 8.5 + 24) / 2}" y="38" font-size="11.5" font-weight="700" fill="${accent}" text-anchor="middle" font-family="Inter, Segoe UI, Arial, sans-serif">${esc(brand.toUpperCase())}</text>
  <!-- Center packaging pedestal -->
  <ellipse cx="160" cy="242" rx="72" ry="14" fill="${accent}" fill-opacity="0.14"/>
  <rect x="88" y="84" width="144" height="156" rx="34" fill="#FFFFFF" filter="url(#ps-${slug})" stroke="${accent}" stroke-opacity="0.14" stroke-width="2"/>
  <text x="160" y="182" font-size="82" text-anchor="middle" font-family="Segoe UI Emoji, Apple Color Emoji, Noto Color Emoji, sans-serif">${emoji}</text>
  <!-- Bottom badge & unit -->
  <rect x="20" y="272" width="104" height="28" rx="14" fill="#111111"/>
  <text x="72" y="290" font-size="10.5" font-weight="800" fill="#F7D51D" text-anchor="middle" letter-spacing="0.6" font-family="Inter, Segoe UI, Arial, sans-serif">${esc(badge)}</text>
  <rect x="216" y="272" width="84" height="28" rx="14" fill="#FFFFFF" stroke="#111111" stroke-opacity="0.12" stroke-width="1.5"/>
  <text x="258" y="290" font-size="11" font-weight="700" fill="#111111" text-anchor="middle" font-family="Inter, Segoe UI, Arial, sans-serif">${esc(unit)}</text>
</svg>`;
  fs.writeFileSync(path.join(prodDir, `${slug}.svg`), svg, 'utf8');
}

console.log(`✅ Generated ${categories.length} category images and ${products.length} product images in /uploads.`);
