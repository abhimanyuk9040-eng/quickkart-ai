const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DATA_FILE = path.resolve(__dirname, '../data/store.json');

function daysAgo(n) {
  return new Date(Date.now() - n * 86400000).toISOString();
}
function minsAgo(n) {
  return new Date(Date.now() - n * 60000).toISOString();
}
function daysFromNow(n) {
  return new Date(Date.now() + n * 86400000).toISOString();
}

function buildSeedData() {
  const adminHash = bcrypt.hashSync('Admin@123', 10);
  const partnerHash = bcrypt.hashSync('Partner@123', 10);
  const customerHash = bcrypt.hashSync('Customer@123', 10);
  const now = new Date().toISOString();

  const categories = [
    { id: 1, name: 'Fruits & Vegetables', slug: 'fruits-vegetables', description: 'Farm-fresh seasonal fruits & crisp vegetables', image_url: '/uploads/categories/fruits-vegetables.svg', accent_color: '#DCFCE7', display_order: 1, is_active: 1, created_at: now },
    { id: 2, name: 'Dairy, Bread & Eggs', slug: 'dairy-bread-eggs', description: 'Fresh milk, artisanal breads, paneer & farm eggs', image_url: '/uploads/categories/dairy-bread-eggs.svg', accent_color: '#FEF9C3', display_order: 2, is_active: 1, created_at: now },
    { id: 3, name: 'Snacks & Munchies', slug: 'snacks-munchies', description: 'Chips, namkeen, roasted nuts & party bites', image_url: '/uploads/categories/snacks-munchies.svg', accent_color: '#FFEDD5', display_order: 3, is_active: 1, created_at: now },
    { id: 4, name: 'Cold Drinks & Juices', slug: 'cold-drinks-juices', description: 'Chilled sodas, juices, iced tea & energy drinks', image_url: '/uploads/categories/cold-drinks-juices.svg', accent_color: '#DBEAFE', display_order: 4, is_active: 1, created_at: now },
    { id: 5, name: 'Breakfast & Instant Food', slug: 'breakfast-instant-food', description: 'Oats, cereals, noodles & ready-to-eat meals', image_url: '/uploads/categories/breakfast-instant-food.svg', accent_color: '#FEE2E2', display_order: 5, is_active: 1, created_at: now },
    { id: 6, name: 'Bakery & Biscuits', slug: 'bakery-biscuits', description: 'Cookies, croissants, rusks & tea-time treats', image_url: '/uploads/categories/bakery-biscuits.svg', accent_color: '#FDE68A', display_order: 6, is_active: 1, created_at: now },
    { id: 7, name: 'Atta, Rice & Dal', slug: 'atta-rice-dal', description: 'Whole wheat flour, basmati rice & lentils', image_url: '/uploads/categories/atta-rice-dal.svg', accent_color: '#FEF3C7', display_order: 7, is_active: 1, created_at: now },
    { id: 8, name: 'Masala & Dry Fruits', slug: 'masala-dry-fruits', description: 'Whole spices, masalas, almonds & cashews', image_url: '/uploads/categories/masala-dry-fruits.svg', accent_color: '#FFEDD5', display_order: 8, is_active: 1, created_at: now },
    { id: 9, name: 'Personal Care', slug: 'personal-care', description: 'Skincare, haircare, bath & oral essentials', image_url: '/uploads/categories/personal-care.svg', accent_color: '#E0E7FF', display_order: 9, is_active: 1, created_at: now },
    { id: 10, name: 'Household Essentials', slug: 'household-essentials', description: 'Detergents, cleaners, tissues & home supplies', image_url: '/uploads/categories/household-essentials.svg', accent_color: '#E0F2FE', display_order: 10, is_active: 1, created_at: now },
    { id: 11, name: 'Baby Care', slug: 'baby-care', description: 'Diapers, wipes, baby food & gentle washes', image_url: '/uploads/categories/baby-care.svg', accent_color: '#FCE7F3', display_order: 11, is_active: 1, created_at: now },
    { id: 12, name: 'Pet Care', slug: 'pet-care', description: 'Dog & cat food, treats & grooming basics', image_url: '/uploads/categories/pet-care.svg', accent_color: '#D1FAE5', display_order: 12, is_active: 1, created_at: now },
  ];

  const pRows = [
    [1, 1, 'Fresh Alphonso Mangoes', 'fresh-alphonso-mangoes', 'FreshHarvest', 'Handpicked Ratnagiri Alphonso mangoes, naturally ripened with rich golden pulp and sweet aroma.', '1 kg', 'QK-FV-001', 420, 349, 17, 48, 10, 4.9, 214, 1, 1, 1],
    [2, 1, 'Organic Red Tomatoes', 'organic-red-tomatoes', 'FarmRoots', 'Juicy, vine-ripened red tomatoes ideal for curries, salads, and fresh chutneys.', '500 g', 'QK-FV-002', 45, 32, 29, 120, 15, 4.6, 189, 1, 1, 0],
    [3, 1, 'Robusta Bananas', 'robusta-bananas', 'FreshHarvest', 'Naturally sweet potassium-rich bananas picked at optimal ripeness for daily snacking.', '6 pcs', 'QK-FV-003', 55, 42, 24, 95, 15, 4.7, 302, 1, 0, 1],
    [4, 1, 'Baby Spinach Leaves', 'baby-spinach-leaves', 'GreenCrate', 'Triple-washed tender baby spinach leaves ready for smoothies, sautes, and salads.', '250 g', 'QK-FV-004', 60, 48, 20, 8, 12, 4.5, 76, 0, 0, 1],
    [5, 1, 'Crisp Shimla Apples', 'crisp-shimla-apples', 'OrchardGold', 'Fresh Himalayan Shimla apples with crisp snap and balanced sweet-tart flavour.', '4 pcs (500 g)', 'QK-FV-005', 165, 139, 16, 62, 10, 4.8, 145, 0, 1, 1],
    [6, 2, 'Amul Taaza Toned Milk', 'amul-taaza-toned-milk', 'Amul', 'Pasteurised toned milk packed fresh every morning, rich in calcium and protein.', '1 L', 'QK-DB-001', 56, 54, 4, 150, 25, 4.8, 540, 1, 1, 1],
    [7, 2, 'Amul Malai Fresh Paneer', 'amul-malai-fresh-paneer', 'Amul', 'Soft and creamy cottage cheese cubes crafted from pure cow & buffalo milk.', '200 g', 'QK-DB-002', 95, 85, 11, 55, 12, 4.7, 288, 1, 1, 0],
    [8, 2, 'Farm Fresh Brown Eggs', 'farm-fresh-brown-eggs', 'Eggoz', 'Nutritious free-range brown eggs rich in Omega-3, hygienically UV-sanitized.', '12 pcs', 'QK-DB-003', 130, 109, 16, 42, 10, 4.8, 211, 1, 0, 1],
    [9, 2, 'Whole Wheat Sandwich Bread', 'whole-wheat-sandwich-bread', 'Modern Bake', 'Soft, fibre-rich 100% atta sandwich bread with zero maida and no artificial colours.', '400 g', 'QK-DB-004', 55, 49, 11, 68, 15, 4.5, 164, 0, 1, 0],
    [10, 2, 'Greek Style Natural Curd', 'greek-style-natural-curd', 'Epigamia', 'Thick, velvety high-protein natural Greek yogurt with active probiotics.', '400 g', 'QK-DB-005', 110, 92, 16, 7, 10, 4.7, 132, 0, 0, 1],
    [11, 3, 'Salted Kettle Potato Chips', 'salted-kettle-potato-chips', 'CrunchCo', 'Thick-cut farm potatoes slow-cooked in sunflower oil with a sprinkle of sea salt.', '150 g', 'QK-SM-001', 90, 69, 23, 88, 15, 4.6, 193, 1, 1, 0],
    [12, 3, 'Peri Peri Roasted Makhana', 'peri-peri-roasted-makhana', 'NutriPop', 'Air-roasted lotus seeds dusted with zesty peri peri spice blend. Light and crunchy.', '80 g', 'QK-SM-002', 149, 119, 20, 64, 12, 4.7, 148, 1, 0, 1],
    [13, 3, 'Bikaneri Bhujia Sev', 'bikaneri-bhujia-sev', 'Haldirams', 'Classic crispy moth-bean and gram-flour bhujia spiced with authentic Rajasthani masalas.', '400 g', 'QK-SM-003', 135, 115, 15, 92, 15, 4.8, 326, 1, 1, 1],
    [14, 3, 'Nacho Cheese Tortilla Chips', 'nacho-cheese-tortilla-chips', 'Cornitos', 'Stone-ground corn tortilla crisps loaded with tangy cheddar cheese seasoning.', '150 g', 'QK-SM-004', 99, 79, 20, 70, 12, 4.5, 112, 0, 0, 1],
    [15, 3, 'Classic Salted Peanuts', 'classic-salted-peanuts', 'Haldirams', 'Golden roasted peanuts with just the right crunch for evening chai and movie nights.', '200 g', 'QK-SM-005', 65, 55, 15, 110, 15, 4.6, 89, 0, 0, 0],
    [16, 4, 'Cold Pressed Valencia Orange Juice', 'cold-pressed-valencia-orange-juice', 'RawPress', '100% cold-pressed Valencia oranges with zero added sugar or preservatives.', '1 L', 'QK-CD-001', 210, 169, 20, 44, 10, 4.8, 174, 1, 1, 1],
    [17, 4, 'Tender Coconut Water', 'tender-coconut-water', 'PaperBoat', 'Refreshing natural tender coconut water packed with electrolytes for instant hydration.', '200 ml x 4', 'QK-CD-002', 140, 118, 16, 76, 12, 4.7, 156, 1, 0, 1],
    [18, 4, 'Sparkling Classic Cola', 'sparkling-classic-cola', 'Coca-Cola', 'Ice-cold crisp sparkling cola beverage perfect for parties and chilled refreshments.', '750 ml', 'QK-CD-003', 45, 40, 11, 180, 25, 4.6, 412, 1, 1, 0],
    [19, 4, 'Peach Iced Tea', 'peach-iced-tea', 'Lipton', 'Cool brewed black tea blended with sweet summer peach flavour.', '500 ml', 'QK-CD-004', 60, 52, 13, 90, 15, 4.5, 98, 0, 0, 1],
    [20, 4, 'Nitro Cold Brew Coffee Can', 'nitro-cold-brew-coffee-can', 'SleepyOwl', 'Smooth dark-roast Arabica cold brew coffee ready to sip straight from the fridge.', '250 ml', 'QK-CD-005', 120, 99, 18, 6, 10, 4.8, 84, 0, 1, 1],
    [21, 5, 'Rolled Gluten-Free Oats', 'rolled-gluten-free-oats', 'Quaker', 'Hearty 100% wholegrain rolled oats for overnight oats, bowls, and smoothies.', '1 kg', 'QK-BI-001', 260, 215, 17, 74, 12, 4.7, 236, 1, 1, 1],
    [22, 5, 'Masala Instant Noodles Pack', 'masala-instant-noodles-pack', 'Maggi', 'Classic 2-minute masala noodles loved by everyone. Value family pack of 6.', '420 g (6 Pack)', 'QK-BI-002', 90, 82, 9, 160, 25, 4.9, 620, 1, 1, 0],
    [23, 5, 'Crunchy Peanut Butter', 'crunchy-peanut-butter', 'Pintola', 'High-protein unsweetened crunchy peanut butter made from roasted bold peanuts.', '510 g', 'QK-BI-003', 249, 199, 20, 58, 10, 4.8, 275, 1, 1, 1],
    [24, 5, 'Almond & Honey Granola', 'almond-honey-granola', 'TrueElements', 'Baked whole oats clustered with roasted almonds, flax seeds, and wildflower honey.', '400 g', 'QK-BI-004', 295, 239, 19, 39, 10, 4.6, 118, 0, 0, 1],
    [25, 5, 'Instant Poha Cup', 'instant-poha-cup', 'MTR', 'Authentic Maharashtrian flattened rice breakfast cup ready in 3 minutes with hot water.', '60 g x 2', 'QK-BI-005', 110, 95, 14, 66, 12, 4.5, 92, 0, 0, 0],
    [26, 6, 'Belgian Choco Chip Cookies', 'belgian-choco-chip-cookies', 'BakeryCraft', 'Crisp golden cookies generously loaded with dark Belgian chocolate chunks.', '200 g', 'QK-BB-001', 160, 129, 19, 62, 10, 4.8, 194, 1, 1, 1],
    [27, 6, 'Artisan Butter Croissants', 'artisan-butter-croissants', 'OvenFresh', 'Flaky, golden-brown French-style croissants layered with real cultured butter.', '2 pcs', 'QK-BB-002', 140, 115, 18, 24, 10, 4.7, 116, 1, 0, 1],
    [28, 6, 'Digestive High Fibre Biscuits', 'digestive-high-fibre-biscuits', 'Britannia', 'Wholesome wheat digestive biscuits crafted with extra dietary fibre for tea time.', '400 g', 'QK-BB-003', 100, 82, 18, 112, 15, 4.6, 205, 0, 1, 0],
    [29, 6, 'Cardamom Elaichi Rusk', 'cardamom-elaichi-rusk', 'Britannia', 'Twice-baked crispy toast rusks infused with aromatic green cardamom.', '300 g', 'QK-BB-004', 70, 58, 17, 85, 12, 4.5, 134, 0, 0, 0],
    [30, 6, 'Garlic Herb Multigrain Lavash', 'garlic-herb-multigrain-lavash', 'OvenFresh', 'Crisp flatbread crackers seasoned with roasted garlic and Mediterranean herbs.', '120 g', 'QK-BB-005', 130, 105, 19, 46, 10, 4.6, 68, 0, 0, 1],
    [31, 7, 'Chakki Fresh Whole Wheat Atta', 'chakki-fresh-whole-wheat-atta', 'Aashirvaad', '100% MP sharbati wheat ground slow for soft, fluffy rotis that stay tender longer.', '5 kg', 'QK-AR-001', 285, 249, 13, 65, 12, 4.8, 410, 1, 1, 1],
    [32, 7, 'Royal Aged Basmati Rice', 'royal-aged-basmati-rice', 'India Gate', 'Extra-long slender basmati grains aged 2 years for fragrant biryanis and pulaos.', '1 kg', 'QK-AR-002', 175, 145, 17, 84, 15, 4.8, 290, 1, 1, 1],
    [33, 7, 'Unpolished Toor Dal', 'unpolished-toor-dal', 'Tata Sampann', 'Protein-rich unpolished yellow pigeon peas with natural aroma and quick cooking time.', '1 kg', 'QK-AR-003', 210, 179, 15, 72, 12, 4.7, 198, 1, 0, 1],
    [34, 7, 'Organic Moong Dal Yellow', 'organic-moong-dal-yellow', '24 Mantra', 'Certified organic split yellow moong dal ideal for khichdi, dal tadka, and soups.', '500 g', 'QK-AR-004', 120, 99, 18, 54, 10, 4.6, 124, 0, 0, 0],
    [35, 7, 'Sona Masoori Steam Rice', 'sona-masoori-steam-rice', 'Daawat', 'Lightweight aromatic everyday rice cultivated in fertile southern river plains.', '5 kg', 'QK-AR-005', 410, 359, 12, 40, 10, 4.7, 162, 0, 1, 0],
    [36, 8, 'California Raw Almonds', 'california-raw-almonds', 'Happilo', 'Premium crunchy California almonds packed fresh for daily nutrition and snacking.', '500 g', 'QK-MD-001', 540, 429, 21, 52, 10, 4.8, 318, 1, 1, 1],
    [37, 8, 'Whole W240 Cashews', 'whole-w240-cashews', 'Happilo', 'King-size creamy white whole cashews ideal for snacking, gifting, and rich gravies.', '250 g', 'QK-MD-002', 360, 289, 20, 48, 10, 4.8, 201, 1, 1, 0],
    [38, 8, 'Lakadong Turmeric Powder', 'lakadong-turmeric-powder', 'Tata Sampann', 'High-curcumin pure golden turmeric powder sourced directly from Meghalaya farms.', '200 g', 'QK-MD-003', 110, 89, 19, 96, 15, 4.7, 144, 0, 1, 1],
    [39, 8, 'Kashmiri Red Chilli Powder', 'kashmiri-red-chilli-powder', 'Everest', 'Vibrant deep-red chilli powder delivering rich colour and gentle aromatic warmth.', '200 g', 'QK-MD-004', 155, 129, 17, 88, 12, 4.7, 172, 0, 0, 0],
    [40, 8, 'Royal Garam Masala Blend', 'royal-garam-masala-blend', 'MDH', 'Freshly roasted blend of cardamom, clove, cinnamon, and nutmeg for aromatic curries.', '100 g', 'QK-MD-005', 115, 98, 15, 9, 12, 4.8, 224, 0, 0, 1],
    [41, 9, 'Vitamin C Hydrating Face Wash', 'vitamin-c-hydrating-face-wash', 'Minimalist', 'Gentle sulphate-free gel cleanser enriched with Vitamin C and aloe for radiant skin.', '100 ml', 'QK-PC-001', 299, 249, 17, 56, 10, 4.7, 188, 1, 1, 1],
    [42, 9, 'Onion & Keratin Shampoo', 'onion-keratin-shampoo', 'Mamaearth', 'Nourishing anti-hairfall shampoo crafted with red onion oil and plant keratin.', '250 ml', 'QK-PC-002', 349, 279, 20, 45, 10, 4.5, 154, 0, 1, 1],
    [43, 9, 'Total Care Mint Toothpaste', 'total-care-mint-toothpaste', 'Colgate', '12-hour germ shield with crisp cooling peppermint freshness for healthy gums.', '200 g', 'QK-PC-003', 140, 124, 11, 130, 20, 4.7, 342, 1, 1, 0],
    [44, 9, 'Shea Butter Body Lotion', 'shea-butter-body-lotion', 'Nivea', 'Deep-moisture fast-absorbing body lotion with pure shea butter for 48h softness.', '400 ml', 'QK-PC-004', 399, 319, 20, 38, 10, 4.7, 167, 0, 0, 1],
    [45, 9, 'Lavender Refreshing Body Wash', 'lavender-refreshing-body-wash', 'Dove', 'Moisturising shower gel infused with calming French lavender and chamomile.', '250 ml', 'QK-PC-005', 225, 185, 18, 62, 10, 4.6, 129, 0, 0, 0],
    [46, 10, 'Matic Front Load Liquid Detergent', 'matic-front-load-liquid-detergent', 'Surf Excel', 'Stain-busting liquid detergent formulated for high-efficiency front load machines.', '2 L', 'QK-HE-001', 495, 419, 15, 50, 10, 4.8, 286, 1, 1, 1],
    [47, 10, 'Lemon Dishwash Gel Bottle', 'lemon-dishwash-gel-bottle', 'Vim', 'Concentrated power of 100 lemons cuts tough grease effortlessly with sparkling finish.', '750 ml', 'QK-HE-002', 199, 165, 17, 84, 15, 4.7, 250, 1, 1, 0],
    [48, 10, 'Ultra Soft Kitchen Towels', 'ultra-soft-kitchen-towels', 'Origami', 'Highly absorbent 2-ply embossed kitchen paper rolls for spills and cooking prep.', '4 Rolls', 'QK-HE-003', 260, 209, 20, 74, 12, 4.6, 118, 0, 0, 1],
    [49, 10, 'Citrus Floor Disinfectant', 'citrus-floor-disinfectant', 'Lizol', 'Kills 99.9% germs leaving floors gleaming with fresh citrus fragrance.', '1 L', 'QK-HE-004', 220, 189, 14, 68, 12, 4.7, 195, 0, 1, 0],
    [50, 10, 'Biodegradable Garbage Bags', 'biodegradable-garbage-bags', 'Shalimar', 'Leak-proof medium drawstring compostable trash liners for clean kitchens.', '30 Bags', 'QK-HE-005', 149, 119, 20, 5, 10, 4.5, 87, 0, 0, 1],
    [51, 11, 'Ultra Soft Diaper Pants (M)', 'ultra-soft-diaper-pants-m', 'Pampers', 'Breathable cotton-soft diaper pants with 12-hour dryness and wetness indicator.', '50 pcs', 'QK-BC-001', 899, 749, 17, 34, 8, 4.9, 264, 1, 1, 1],
    [52, 11, '99% Pure Water Baby Wipes', 'pure-water-baby-wipes', 'MotherSparsh', 'Unscented plant-derived water wipes gentle on newborn sensitive skin.', '72 Wipes', 'QK-BC-002', 249, 189, 24, 66, 12, 4.8, 179, 0, 1, 1],
    [53, 11, 'Gentle Tear-Free Baby Wash', 'gentle-tear-free-baby-wash', 'Sebamed', 'pH 5.5 ultra-mild baby bath cleanser supporting delicate skin barrier development.', '200 ml', 'QK-BC-003', 420, 359, 15, 28, 8, 4.8, 122, 0, 0, 1],
    [54, 11, 'Organic Apple Oats Baby Cereal', 'organic-apple-oats-baby-cereal', 'Cerelac', 'Iron-fortified wholesome stage-2 cereal with real apple and toasted oats.', '300 g', 'QK-BC-004', 285, 249, 13, 42, 10, 4.7, 146, 0, 0, 0],
    [55, 11, 'Soothing Baby Rash Cream', 'soothing-baby-rash-cream', 'Himalaya', 'Almond oil and zinc oxide formula protects and soothes delicate diaper area.', '100 g', 'QK-BC-005', 165, 139, 16, 54, 10, 4.6, 98, 0, 0, 0],
    [56, 12, 'Adult Dog Chicken & Rice Food', 'adult-dog-chicken-rice-food', 'Pedigree', 'Balanced complete dry kibble rich in protein, omega fatty acids, and calcium.', '1.2 kg', 'QK-PT-001', 399, 339, 15, 44, 10, 4.8, 184, 1, 1, 1],
    [57, 12, 'Ocean Fish Cat Dry Food', 'ocean-fish-cat-dry-food', 'Whiskas', 'Crunchy fish-flavoured pockets formulated for glossy coat and bright eyes.', '1.2 kg', 'QK-PT-002', 440, 375, 15, 36, 10, 4.7, 138, 0, 1, 1],
    [58, 12, 'Peanut Butter Dog Dental Chews', 'peanut-butter-dog-dental-chews', 'Drools', 'Daily tartar-control chew sticks dogs love with refreshing mint & peanut flavour.', '180 g', 'QK-PT-003', 199, 159, 20, 62, 10, 4.7, 112, 0, 0, 1],
    [59, 12, 'Clumping Bentonite Cat Litter', 'clumping-bentonite-cat-litter', 'PurePet', 'Fast-clumping odour-locking lavender scented natural bentonite cat litter.', '5 kg', 'QK-PT-004', 499, 399, 20, 8, 10, 4.6, 94, 0, 0, 0],
    [60, 12, 'Oatmeal Anti-Itch Pet Shampoo', 'oatmeal-anti-itch-pet-shampoo', 'CaptainZack', 'Tear-free soothing oatmeal & tea tree cleanser for shiny, tangle-free fur.', '200 ml', 'QK-PT-005', 325, 265, 18, 31, 8, 4.7, 76, 0, 0, 0],
  ];

  const products = pRows.map(([id, category_id, name, slug, brand, description, unit, sku, original_price, price, discount_percent, stock_quantity, low_stock_threshold, rating_avg, rating_count, is_popular, is_bestseller, is_recommended]) => ({
    id,
    category_id,
    name,
    slug,
    brand,
    description,
    unit,
    sku,
    original_price,
    price,
    discount_percent,
    stock_quantity,
    low_stock_threshold,
    image_url: `/uploads/products/${slug}.svg`,
    rating_avg,
    rating_count,
    is_popular,
    is_bestseller,
    is_recommended,
    is_active: 1,
    created_at: daysAgo(60 - id),
    updated_at: now,
  }));

  return {
    settings: {
      store_name: 'QuickKart',
      store_tagline: 'Groceries delivered in 10 minutes',
      support_email: 'support@quickkart.in',
      support_phone: '+91 80-4567-8900',
      dark_store_address: 'QuickKart Dark Store #14, 80 Feet Road, Koramangala 4th Block, Bengaluru 560034',
      delivery_fee: 25,
      free_delivery_threshold: 299,
      handling_fee: 5,
      default_eta_minutes: 12,
      delivery_partner_payout: 35,
    },
    users: [
      { id: 1, name: 'QuickKart Admin', email: 'admin@quickkart.in', phone: '9876543210', password_hash: adminHash, role: 'admin', avatar_url: null, is_active: 1, last_login_at: null, created_at: daysAgo(45) },
      { id: 2, name: 'Rajesh Kumar', email: 'rajesh@quickkart.in', phone: '9876543211', password_hash: partnerHash, role: 'delivery_partner', avatar_url: null, is_active: 1, last_login_at: null, created_at: daysAgo(30) },
      { id: 3, name: 'Vikram Singh', email: 'vikram@quickkart.in', phone: '9876543212', password_hash: partnerHash, role: 'delivery_partner', avatar_url: null, is_active: 1, last_login_at: null, created_at: daysAgo(28) },
      { id: 4, name: 'Ananya Sharma', email: 'ananya@example.com', phone: '9876543213', password_hash: customerHash, role: 'customer', avatar_url: null, is_active: 1, last_login_at: null, created_at: daysAgo(20) },
      { id: 5, name: 'Rohan Verma', email: 'rohan@example.com', phone: '9876543214', password_hash: customerHash, role: 'customer', avatar_url: null, is_active: 1, last_login_at: null, created_at: daysAgo(15) },
    ],
    addresses: [
      { id: 1, user_id: 4, label: 'Home', recipient_name: 'Ananya Sharma', phone: '9876543213', address_line1: 'Flat 402, Palm Grove Residency', address_line2: '12th Main, Koramangala 4th Block', landmark: 'Near Sony World Signal', city: 'Bengaluru', state: 'Karnataka', pincode: '560034', latitude: 12.935224, longitude: 77.62448, is_default: 1, updated_at: now },
      { id: 2, user_id: 4, label: 'Work', recipient_name: 'Ananya Sharma', phone: '9876543213', address_line1: 'Tower B, 6th Floor, Prestige Tech Park', address_line2: 'Outer Ring Road, Marathahalli', landmark: 'Opposite Bellandur Gate', city: 'Bengaluru', state: 'Karnataka', pincode: '560103', latitude: 12.927923, longitude: 77.684434, is_default: 0, updated_at: now },
      { id: 3, user_id: 5, label: 'Home', recipient_name: 'Rohan Verma', phone: '9876543214', address_line1: 'House 18, 5th Cross, Indiranagar', address_line2: '100 Feet Road', landmark: 'Near CMH Metro Station', city: 'Bengaluru', state: 'Karnataka', pincode: '560038', latitude: 12.971891, longitude: 77.641154, is_default: 1, updated_at: now },
    ],
    delivery_partners: [
      { id: 1, user_id: 2, vehicle_type: 'Electric Scooter', vehicle_number: 'KA-01-EQ-4821', license_number: 'KA0120200011223', is_online: 1, rating: 4.9, total_deliveries: 148, total_earnings: 5420, created_at: daysAgo(30) },
      { id: 2, user_id: 3, vehicle_type: 'Bike', vehicle_number: 'KA-03-JK-7712', license_number: 'KA0320190044556', is_online: 1, rating: 4.75, total_deliveries: 92, total_earnings: 3310, created_at: daysAgo(28) },
    ],
    categories,
    products,
    carts: [
      { id: 1, user_id: 4, coupon_code: null },
      { id: 2, user_id: 5, coupon_code: null },
    ],
    cart_items: [],
    wishlists: [
      { id: 1, user_id: 4 },
      { id: 2, user_id: 5 },
    ],
    wishlist_items: [
      { id: 1, wishlist_id: 1, product_id: 1, created_at: daysAgo(3) },
      { id: 2, wishlist_id: 1, product_id: 16, created_at: daysAgo(2) },
      { id: 3, wishlist_id: 1, product_id: 36, created_at: daysAgo(1) },
    ],
    coupons: [
      { id: 1, code: 'QUICK100', title: 'Flat 20% Off Welcome Offer', description: 'Get 20% off up to ₹100 on your first QuickKart order above ₹299.', discount_percent: 20, min_order_amount: 299, max_discount_amount: 100, usage_limit: 500, used_count: 14, expires_at: daysFromNow(180), is_active: 1, created_at: daysAgo(30) },
      { id: 2, code: 'FRESH15', title: '15% Off Fresh Groceries', description: 'Save 15% up to ₹150 on fresh essentials above ₹499.', discount_percent: 15, min_order_amount: 499, max_discount_amount: 150, usage_limit: 300, used_count: 8, expires_at: daysFromNow(120), is_active: 1, created_at: daysAgo(25) },
      { id: 3, code: 'WEEKEND25', title: 'Weekend Mega Saver', description: 'Flat 25% off up to ₹200 on orders above ₹799.', discount_percent: 25, min_order_amount: 799, max_discount_amount: 200, usage_limit: 200, used_count: 5, expires_at: daysFromNow(90), is_active: 1, created_at: daysAgo(20) },
      { id: 4, code: 'SNACK10', title: '10% Off Munchies', description: 'Enjoy 10% off up to ₹60 on quick snack runs above ₹199.', discount_percent: 10, min_order_amount: 199, max_discount_amount: 60, usage_limit: 1000, used_count: 21, expires_at: daysFromNow(365), is_active: 1, created_at: daysAgo(15) },
    ],
    coupon_usage: [
      { id: 1, coupon_id: 1, user_id: 4, order_id: 1, discount_amount: 100, used_at: daysAgo(2) },
      { id: 2, coupon_id: 2, user_id: 5, order_id: 4, discount_amount: 126.45, used_at: daysAgo(5) },
    ],
    orders: [
      {
        id: 1, order_number: 'QK-20261218-1001', user_id: 4, address_id: 1, delivery_partner_id: 1,
        shipping_address_snapshot: { label: 'Home', recipient_name: 'Ananya Sharma', phone: '9876543213', address_line1: 'Flat 402, Palm Grove Residency', address_line2: '12th Main, Koramangala 4th Block', landmark: 'Near Sony World Signal', city: 'Bengaluru', state: 'Karnataka', pincode: '560034' },
        delivery_instructions: 'Leave at door, ring bell once.',
        subtotal: 627, product_discount: 117, coupon_id: 1, coupon_code: 'QUICK100', coupon_discount: 100, delivery_fee: 0, handling_fee: 5, total_amount: 532,
        payment_method: 'razorpay', payment_status: 'paid', status: 'delivered', estimated_delivery_minutes: 12, cancel_reason: null,
        placed_at: daysAgo(2), confirmed_at: daysAgo(2), packed_at: daysAgo(2), out_for_delivery_at: daysAgo(2), delivered_at: daysAgo(2), created_at: daysAgo(2),
      },
      {
        id: 2, order_number: 'QK-20261219-1002', user_id: 5, address_id: 3, delivery_partner_id: 2,
        shipping_address_snapshot: { label: 'Home', recipient_name: 'Rohan Verma', phone: '9876543214', address_line1: 'House 18, 5th Cross, Indiranagar', address_line2: '100 Feet Road', landmark: 'Near CMH Metro Station', city: 'Bengaluru', state: 'Karnataka', pincode: '560038' },
        delivery_instructions: 'Call when at gate.',
        subtotal: 469, product_discount: 88, coupon_id: null, coupon_code: null, coupon_discount: 0, delivery_fee: 0, handling_fee: 5, total_amount: 474,
        payment_method: 'upi', payment_status: 'paid', status: 'delivered', estimated_delivery_minutes: 14, cancel_reason: null,
        placed_at: daysAgo(1), confirmed_at: daysAgo(1), packed_at: daysAgo(1), out_for_delivery_at: daysAgo(1), delivered_at: daysAgo(1), created_at: daysAgo(1),
      },
      {
        id: 3, order_number: 'QK-20261220-1003', user_id: 4, address_id: 1, delivery_partner_id: 1,
        shipping_address_snapshot: { label: 'Home', recipient_name: 'Ananya Sharma', phone: '9876543213', address_line1: 'Flat 402, Palm Grove Residency', address_line2: '12th Main, Koramangala 4th Block', landmark: 'Near Sony World Signal', city: 'Bengaluru', state: 'Karnataka', pincode: '560034' },
        delivery_instructions: 'Hand over directly.',
        subtotal: 511, product_discount: 82, coupon_id: null, coupon_code: null, coupon_discount: 0, delivery_fee: 0, handling_fee: 5, total_amount: 516,
        payment_method: 'cod', payment_status: 'pending', status: 'out_for_delivery', estimated_delivery_minutes: 10, cancel_reason: null,
        placed_at: minsAgo(18), confirmed_at: minsAgo(15), packed_at: minsAgo(10), out_for_delivery_at: minsAgo(6), delivered_at: null, created_at: minsAgo(18),
      },
      {
        id: 4, order_number: 'QK-20261215-1004', user_id: 5, address_id: 3, delivery_partner_id: 1,
        shipping_address_snapshot: { label: 'Home', recipient_name: 'Rohan Verma', phone: '9876543214', address_line1: 'House 18, 5th Cross, Indiranagar', address_line2: '100 Feet Road', landmark: 'Near CMH Metro Station', city: 'Bengaluru', state: 'Karnataka', pincode: '560038' },
        delivery_instructions: '',
        subtotal: 843, product_discount: 152, coupon_id: 2, coupon_code: 'FRESH15', coupon_discount: 126.45, delivery_fee: 0, handling_fee: 5, total_amount: 721.55,
        payment_method: 'razorpay', payment_status: 'paid', status: 'delivered', estimated_delivery_minutes: 11, cancel_reason: null,
        placed_at: daysAgo(5), confirmed_at: daysAgo(5), packed_at: daysAgo(5), out_for_delivery_at: daysAgo(5), delivered_at: daysAgo(5), created_at: daysAgo(5),
      },
      {
        id: 5, order_number: 'QK-20261220-1005', user_id: 4, address_id: 2, delivery_partner_id: null,
        shipping_address_snapshot: { label: 'Work', recipient_name: 'Ananya Sharma', phone: '9876543213', address_line1: 'Tower B, 6th Floor, Prestige Tech Park', address_line2: 'Outer Ring Road, Marathahalli', landmark: 'Opposite Bellandur Gate', city: 'Bengaluru', state: 'Karnataka', pincode: '560103' },
        delivery_instructions: 'Drop at reception desk.',
        subtotal: 268, product_discount: 48, coupon_id: null, coupon_code: null, coupon_discount: 0, delivery_fee: 25, handling_fee: 5, total_amount: 298,
        payment_method: 'upi', payment_status: 'paid', status: 'preparing_order', estimated_delivery_minutes: 12, cancel_reason: null,
        placed_at: minsAgo(5), confirmed_at: minsAgo(3), packed_at: null, out_for_delivery_at: null, delivered_at: null, created_at: minsAgo(5),
      },
    ],
    order_items: [
      { id: 1, order_id: 1, product_id: 1, product_name: 'Fresh Alphonso Mangoes', product_brand: 'FreshHarvest', product_unit: '1 kg', product_image: '/uploads/products/fresh-alphonso-mangoes.svg', original_price: 420, unit_price: 349, quantity: 1, total_price: 349 },
      { id: 2, order_id: 1, product_id: 6, product_name: 'Amul Taaza Toned Milk', product_brand: 'Amul', product_unit: '1 L', product_image: '/uploads/products/amul-taaza-toned-milk.svg', original_price: 56, unit_price: 54, quantity: 2, total_price: 108 },
      { id: 3, order_id: 1, product_id: 7, product_name: 'Amul Malai Fresh Paneer', product_brand: 'Amul', product_unit: '200 g', product_image: '/uploads/products/amul-malai-fresh-paneer.svg', original_price: 95, unit_price: 85, quantity: 2, total_price: 170 },
      { id: 4, order_id: 2, product_id: 16, product_name: 'Cold Pressed Valencia Orange Juice', product_brand: 'RawPress', product_unit: '1 L', product_image: '/uploads/products/cold-pressed-valencia-orange-juice.svg', original_price: 210, unit_price: 169, quantity: 1, total_price: 169 },
      { id: 5, order_id: 2, product_id: 23, product_name: 'Crunchy Peanut Butter', product_brand: 'Pintola', product_unit: '510 g', product_image: '/uploads/products/crunchy-peanut-butter.svg', original_price: 249, unit_price: 199, quantity: 1, total_price: 199 },
      { id: 6, order_id: 2, product_id: 11, product_name: 'Salted Kettle Potato Chips', product_brand: 'CrunchCo', product_unit: '150 g', product_image: '/uploads/products/salted-kettle-potato-chips.svg', original_price: 90, unit_price: 69, quantity: 1, total_price: 69 },
      { id: 7, order_id: 2, product_id: 2, product_name: 'Organic Red Tomatoes', product_brand: 'FarmRoots', product_unit: '500 g', product_image: '/uploads/products/organic-red-tomatoes.svg', original_price: 45, unit_price: 32, quantity: 1, total_price: 32 },
      { id: 8, order_id: 3, product_id: 31, product_name: 'Chakki Fresh Whole Wheat Atta', product_brand: 'Aashirvaad', product_unit: '5 kg', product_image: '/uploads/products/chakki-fresh-whole-wheat-atta.svg', original_price: 285, unit_price: 249, quantity: 1, total_price: 249 },
      { id: 9, order_id: 3, product_id: 13, product_name: 'Bikaneri Bhujia Sev', product_brand: 'Haldirams', product_unit: '400 g', product_image: '/uploads/products/bikaneri-bhujia-sev.svg', original_price: 135, unit_price: 115, quantity: 1, total_price: 115 },
      { id: 10, order_id: 3, product_id: 22, product_name: 'Masala Instant Noodles Pack', product_brand: 'Maggi', product_unit: '420 g (6 Pack)', product_image: '/uploads/products/masala-instant-noodles-pack.svg', original_price: 90, unit_price: 82, quantity: 1, total_price: 82 },
      { id: 11, order_id: 3, product_id: 11, product_name: 'Salted Kettle Potato Chips', product_brand: 'CrunchCo', product_unit: '150 g', product_image: '/uploads/products/salted-kettle-potato-chips.svg', original_price: 90, unit_price: 65, quantity: 1, total_price: 65 },
      { id: 12, order_id: 4, product_id: 36, product_name: 'California Raw Almonds', product_brand: 'Happilo', product_unit: '500 g', product_image: '/uploads/products/california-raw-almonds.svg', original_price: 540, unit_price: 429, quantity: 1, total_price: 429 },
      { id: 13, order_id: 4, product_id: 46, product_name: 'Matic Front Load Liquid Detergent', product_brand: 'Surf Excel', product_unit: '2 L', product_image: '/uploads/products/matic-front-load-liquid-detergent.svg', original_price: 495, unit_price: 414, quantity: 1, total_price: 414 },
      { id: 14, order_id: 5, product_id: 8, product_name: 'Farm Fresh Brown Eggs', product_brand: 'Eggoz', product_unit: '12 pcs', product_image: '/uploads/products/farm-fresh-brown-eggs.svg', original_price: 130, unit_price: 109, quantity: 1, total_price: 109 },
      { id: 15, order_id: 5, product_id: 27, product_name: 'Artisan Butter Croissants', product_brand: 'OvenFresh', product_unit: '2 pcs', product_image: '/uploads/products/artisan-butter-croissants.svg', original_price: 140, unit_price: 115, quantity: 1, total_price: 115 },
      { id: 16, order_id: 5, product_id: 3, product_name: 'Robusta Bananas', product_brand: 'FreshHarvest', product_unit: '6 pcs', product_image: '/uploads/products/robusta-bananas.svg', original_price: 55, unit_price: 44, quantity: 1, total_price: 44 },
    ],
    payments: [
      { id: 1, order_id: 1, user_id: 4, payment_method: 'razorpay', amount: 532, currency: 'INR', status: 'paid', razorpay_order_id: 'order_QK_test_1001', razorpay_payment_id: 'pay_QK_test_1001', upi_id: null, transaction_ref: 'TXN-QK-1001', paid_at: daysAgo(2), created_at: daysAgo(2) },
      { id: 2, order_id: 2, user_id: 5, payment_method: 'upi', amount: 474, currency: 'INR', status: 'paid', razorpay_order_id: null, razorpay_payment_id: null, upi_id: 'rohan@okaxis', transaction_ref: 'UPI-QK-1002', paid_at: daysAgo(1), created_at: daysAgo(1) },
      { id: 3, order_id: 3, user_id: 4, payment_method: 'cod', amount: 516, currency: 'INR', status: 'pending', razorpay_order_id: null, razorpay_payment_id: null, upi_id: null, transaction_ref: 'COD-QK-1003', paid_at: null, created_at: minsAgo(18) },
      { id: 4, order_id: 4, user_id: 5, payment_method: 'razorpay', amount: 721.55, currency: 'INR', status: 'paid', razorpay_order_id: 'order_QK_test_1004', razorpay_payment_id: 'pay_QK_test_1004', upi_id: null, transaction_ref: 'TXN-QK-1004', paid_at: daysAgo(5), created_at: daysAgo(5) },
      { id: 5, order_id: 5, user_id: 4, payment_method: 'upi', amount: 298, currency: 'INR', status: 'paid', razorpay_order_id: null, razorpay_payment_id: null, upi_id: 'ananya@ybl', transaction_ref: 'UPI-QK-1005', paid_at: minsAgo(5), created_at: minsAgo(5) },
    ],
    delivery_assignments: [
      { id: 1, order_id: 1, delivery_partner_id: 1, status: 'delivered', pickup_location: 'QuickKart Dark Store #14, Koramangala 4th Block, Bengaluru', delivery_earning: 35, assigned_at: daysAgo(2), accepted_at: daysAgo(2), picked_up_at: daysAgo(2), out_for_delivery_at: daysAgo(2), delivered_at: daysAgo(2), updated_at: daysAgo(2) },
      { id: 2, order_id: 2, delivery_partner_id: 2, status: 'delivered', pickup_location: 'QuickKart Dark Store #14, Koramangala 4th Block, Bengaluru', delivery_earning: 35, assigned_at: daysAgo(1), accepted_at: daysAgo(1), picked_up_at: daysAgo(1), out_for_delivery_at: daysAgo(1), delivered_at: daysAgo(1), updated_at: daysAgo(1) },
      { id: 3, order_id: 3, delivery_partner_id: 1, status: 'out_for_delivery', pickup_location: 'QuickKart Dark Store #14, Koramangala 4th Block, Bengaluru', delivery_earning: 40, assigned_at: minsAgo(15), accepted_at: minsAgo(13), picked_up_at: minsAgo(9), out_for_delivery_at: minsAgo(6), delivered_at: null, updated_at: minsAgo(6) },
      { id: 4, order_id: 4, delivery_partner_id: 1, status: 'delivered', pickup_location: 'QuickKart Dark Store #14, Koramangala 4th Block, Bengaluru', delivery_earning: 45, assigned_at: daysAgo(5), accepted_at: daysAgo(5), picked_up_at: daysAgo(5), out_for_delivery_at: daysAgo(5), delivered_at: daysAgo(5), updated_at: daysAgo(5) },
    ],
    reviews: [
      { id: 1, product_id: 1, user_id: 4, rating: 5, title: 'Super sweet & fresh!', comment: 'Arrived in 9 minutes and smelled amazing. Every mango was ripe and juicy.', created_at: daysAgo(2) },
      { id: 2, product_id: 6, user_id: 5, rating: 5, title: 'Always chilled', comment: 'Delivered cold right on time for morning tea.', created_at: daysAgo(3) },
      { id: 3, product_id: 16, user_id: 4, rating: 5, title: 'Tastes freshly squeezed', comment: 'Zero sugar taste, super refreshing after workouts.', created_at: daysAgo(1) },
      { id: 4, product_id: 31, user_id: 5, rating: 5, title: 'Softest rotis', comment: 'Authentic chakki wheat, fresh pack date.', created_at: daysAgo(4) },
      { id: 5, product_id: 36, user_id: 4, rating: 4, title: 'Crunchy and clean', comment: 'Very good quality almonds in resealable pouch.', created_at: daysAgo(5) },
    ],
    inventory_logs: [
      { id: 1, product_id: 1, change_quantity: 48, previous_stock: 0, new_stock: 48, reason: 'initial_stock', note: 'Initial dark store inventory load', performed_by: 1, created_at: daysAgo(10) },
      { id: 2, product_id: 4, change_quantity: 8, previous_stock: 0, new_stock: 8, reason: 'initial_stock', note: 'Low stock alert item - restock soon', performed_by: 1, created_at: daysAgo(10) },
      { id: 3, product_id: 10, change_quantity: 7, previous_stock: 0, new_stock: 7, reason: 'initial_stock', note: 'Low stock alert item - restock soon', performed_by: 1, created_at: daysAgo(10) },
      { id: 4, product_id: 20, change_quantity: 6, previous_stock: 0, new_stock: 6, reason: 'initial_stock', note: 'Low stock alert item - restock soon', performed_by: 1, created_at: daysAgo(10) },
      { id: 5, product_id: 40, change_quantity: 9, previous_stock: 0, new_stock: 9, reason: 'initial_stock', note: 'Low stock alert item - restock soon', performed_by: 1, created_at: daysAgo(10) },
      { id: 6, product_id: 50, change_quantity: 5, previous_stock: 0, new_stock: 5, reason: 'initial_stock', note: 'Low stock alert item - restock soon', performed_by: 1, created_at: daysAgo(10) },
      { id: 7, product_id: 59, change_quantity: 8, previous_stock: 0, new_stock: 8, reason: 'initial_stock', note: 'Low stock alert item - restock soon', performed_by: 1, created_at: daysAgo(10) },
    ],
  };
}

let store;

function loadStore() {
  if (fs.existsSync(DATA_FILE)) {
    try {
      store = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      return store;
    } catch {
      console.warn('Could not parse data/store.json, regenerating seed data.');
    }
  }
  store = buildSeedData();
  saveStore();
  return store;
}

function saveStore() {
  try {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf8');
  } catch (err) {
    console.warn('Warning: could not persist store.json:', err.message);
  }
}

function nextId(table) {
  const list = store[table] || [];
  if (!list.length) return 1;
  return Math.max(...list.map((r) => Number(r.id) || 0)) + 1;
}

loadStore();

module.exports = { store, saveStore, nextId };
