import { Product, ProductPack } from '@/shared/types';

export interface PipelineProduct {
  id: string;
  name: string;
  tagline: string;
  category: string;
  expectedLaunch: string;
  image: string;
  badge: string;
}

export const LAUNCH_PRODUCTS: Product[] = [
  // FLAGSHIP 1: EXTEND DELAY SPRAY (FOR HIM / TIMING & CONFIDENCE)
  {
    id: 'pt-extend-spray',
    name: 'Extend Long Last Delay Spray (50g)',
    tagline: 'Clinically tested transfer-free formula engineered for prolonged endurance',
    category: 'extend',
    basePrice: 499,
    rating: 4.9,
    reviewsCount: 3840,
    badge: 'Flagship #1 • For Him 🔥',
    badgeType: 'blue',
    isBestseller: true,
    image: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451357/raftaar/images/aye5knuj7kz8jbs7lprc.jpg',
    videoUrl: 'https://res.cloudinary.com/xufcfdvu/video/upload/v1798451358/raftaar/videos/ad3v3eelx7kyx7jrxtqo.mp4',
    coverVideo: true,
    description: 'Raftaar Extend is formulated with micro-absorption Ayurvedic botanical clove extract (Lavang), Pudina Satva, and Jaiphal to gently soothe hyper-sensitive nerve endings. Absorbs completely in 10 minutes with zero chemical numbness, zero transfer to your partner, and zero loss of natural firmness or sensation.',
    features: [
      'Transfer-free formulation (partner feels no numbness)',
      'Fast 10-minute micro-absorption rate',
      'Non-greasy, pocket-friendly aluminium discreet canister',
      '100% safe for oral intimate play after absorption'
    ],
    specs: {
      volume: '50g (~120 metered sprays)',
      ingredients: 'Syzygium aromaticum (Clove Extract), Mentha Arvensis, Tocopherol (Vitamin E)',
      safeForSkin: 'Dermatologically Tested, AYUSH Approved, Non-Toxic'
    },
    packs: [
      { packSize: 1, label: 'Single Canister (50g)', price: 499, originalPrice: 699, discount: '28% OFF' },
      { packSize: 2, label: 'Pack of 2 (100g Total)', price: 899, originalPrice: 1398, discount: '36% OFF' },
      { packSize: 3, label: 'Pack of 3 (Ultimate Stock)', price: 1249, originalPrice: 2097, discount: '40% OFF' },
    ],
    inStock: true,
    discreetPackagingGuaranteed: true,
    howToUse: [
      'Shake the aluminium canister well for 5 seconds.',
      'Hold 5 cm away and apply 2-3 sprays directly to the targeted sensitive area.',
      'Allow 10-15 minutes for complete micro-absorption before intimacy.',
      'Optionally wipe gently with a soft damp cloth before contact if preferred.'
    ],
    faq: [
      { q: 'Will this numb my partner?', a: 'No. The micro-absorption technology ensures the botanical extracts absorb fully within 10 minutes without transferring.' },
      { q: 'How long do the effects last?', a: 'Typically provides an extended duration of 20 to 45 minutes of sustained endurance depending on sensitivity.' },
      { q: 'Is the delivery package discreet?', a: 'Yes! Delivered in a plain brown corrugated box with zero brand logos. Sender is marked "PT Logistics".' }
    ]
  },

  // FLAGSHIP 2: PURE HIMALAYAN SHILAJIT GOLD RESIN (20G)
  {
    id: 'pt-shilajit-gold',
    name: 'Pure Himalayan Shilajit Gold Resin (20g)',
    tagline: 'Harvested from 18,000+ ft with 24K Gold (Swarna Bhasma) & >75% Fulvic Acid',
    category: 'supplements',
    basePrice: 999,
    rating: 5.0,
    reviewsCount: 3420,
    badge: 'Flagship #2 • Pure Ayurvedic Gold 🌿',
    badgeType: 'green',
    isBestseller: true,
    image: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451359/raftaar/images/yhnktgilotbs8qows5er.jpg',
    videoUrl: 'https://res.cloudinary.com/xufcfdvu/video/upload/v1798451359/raftaar/videos/dne9kpzjhe2isaa3hm9w.mp4',
    coverVideo: true,
    description: '100% Shuddh Himalayan Shilajit resin purified through classical Ayurvedic Agnitapi Shodhana. Enriched with 24K Gold Bhasma, Ashwagandha, and Gokshura. Increases natural stamina, cellular energy, core vitality, and physical endurance without synthetic chemicals.',
    features: [
      'High Potency: >75% active Fulvic Acid content',
      'Infused with 24K Ayurvedic Swarna Bhasma (Gold Dust)',
      'NABL 3rd-party lab tested: 100% free of heavy metals & synthetic steroids',
      'Includes complimentary handcrafted brass dosing spoon'
    ],
    specs: {
      volume: '20g Pure Resin (~60 daily doses)',
      ingredients: 'Shuddh Himalayan Shilajit (85%), Swarna Bhasma (Gold Dust), Ashwagandha, Safed Musli, Gokshura',
      safeForSkin: '100% Ayurvedic, Non-Habit Forming, GMP Certified, AYUSH Approved'
    },
    packs: [
      { packSize: 1, label: 'Single Luxury Jar (20g) + Brass Spoon', price: 999, originalPrice: 1499, discount: '33% OFF' },
      { packSize: 2, label: 'Pack of 2 Jars (40g Stock)', price: 1799, originalPrice: 2998, discount: '40% OFF' },
    ],
    inStock: true,
    discreetPackagingGuaranteed: true,
    howToUse: [
      'Take a pea-sized amount (300-500mg) using the included brass spoon.',
      'Dissolve thoroughly in lukewarm water, warm milk, or green tea.',
      'Consume once daily in the morning or 30 minutes before bedtime.',
      'Use consistently for 4 to 8 weeks for maximum peak vitality and stamina.'
    ],
    faq: [
      { q: 'Is this 100% pure Himalayan Shilajit?', a: 'Yes! Harvested from 18,000+ ft elevations in the Himalayas and purified using traditional Ayurvedic methods without heat degradation.' },
      { q: 'How long until I experience results?', a: 'Most individuals experience enhanced physical energy and stamina within 7 to 10 days of consistent daily use.' },
      { q: 'Is it tested for heavy metals?', a: 'Yes, every batch is certified by independent NABL-accredited laboratories to be 100% free from lead, arsenic, and mercury.' }
    ]
  }
];

// THE POWER DUO COMBO AS A FULL PRODUCT
export const DUO_BUNDLE_PRODUCT: Product = {
  id: 'pt-power-duo-bundle',
  name: 'The Raftaar Ayurvedic Power Duo Kit',
  tagline: 'Extend Herbal Delay Spray (50g) + Pure Himalayan Shilajit Gold Resin (20g)',
  category: 'couples',
  basePrice: 1399,
  rating: 5.0,
  reviewsCount: 1420,
  badge: 'Best Value Ayurvedic Kit 🌿',
  badgeType: 'red',
  image: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451360/raftaar/images/s4xagn2aeupk3gidv0rd.jpg',
  videoUrl: 'https://res.cloudinary.com/xufcfdvu/video/upload/v1798451361/raftaar/videos/dpe6rbgj0ne0dgrx9cbn.mp4',
  coverVideo: true,
  description: 'The ultimate 100% Ayurvedic synergy kit for couples and peak intimacy. Combines Internal Vitality (Pure Himalayan Shilajit Gold Resin) with External Climax Endurance (Extend Herbal Delay Spray). 100% natural, AYUSH approved, zero chemical numbness, and delivered in plain discreet packaging.',
  features: [
    'Complete Ayurvedic synergy: Internal Core Energy + External Lasting Power',
    'Extend Herbal Delay Spray (50g, 120+ metered sprays with pure Clove & Mint)',
    'Pure Himalayan Shilajit Gold Resin (20g jar with 24K Swarna Bhasma)',
    'Handcrafted Ayurvedic Brass Measuring Spoon included',
    'Save over ₹799 compared to purchasing individually'
  ],
  specs: {
    material: 'Amber Glass Jar + Aluminium Metered Canister + Brass Spoon',
    waterproof: '100% Ayurvedic & Botanical',
    power: 'Natural Herb Extracts',
    safeForSkin: '100% Chemical-free, AYUSH approved, GMP Certified'
  },
  packs: [
    { packSize: 1, label: 'Complete Duo Box Set', price: 1399, originalPrice: 2198, discount: '36% OFF' },
    { packSize: 2, label: 'Twin Duo Sets (Gift Pack)', price: 2599, originalPrice: 4396, discount: '40% OFF' }
  ],
  inStock: true,
  discreetPackagingGuaranteed: true,
  howToUse: [
    'Daily Morning/Night: Take pea-sized Shilajit Gold Resin dissolved in warm milk/water for daily cellular stamina.',
    'Before Intimacy: Apply 2-3 sprays of Extend Herbal Delay Spray 10-15 minutes prior for prolonged duration without partner transfer.',
    'Enjoy synced, natural intimacy powered 100% by Ayurvedic botanicals.'
  ],
  faq: [
    { q: 'Does this come in separate boxes?', a: 'Both arrive nestled together inside a tamper-evident presentation gift box, wrapped in a plain brown shipping carton marked "PT Logistics".' },
    { q: 'Can both products be used together?', a: 'Yes! They are designed as a dual-action system: Shilajit works internally for energy and stamina, while Extend Spray works externally for local sensitivity control.' }
  ]
};

export const DUO_BUNDLE = {
  id: 'pt-power-duo-bundle',
  name: 'The Raftaar Ayurvedic Power Duo Kit',
  tagline: 'Extend Herbal Delay Spray (50g) + Pure Himalayan Shilajit Gold Resin (20g) in luxury gift box',
  price: 1399,
  originalPrice: 2198,
  discount: '36% OFF • SAVE ₹799',
  image: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451360/raftaar/images/s4xagn2aeupk3gidv0rd.jpg',
  videoUrl: 'https://res.cloudinary.com/xufcfdvu/video/upload/v1798451361/raftaar/videos/dpe6rbgj0ne0dgrx9cbn.mp4',
  coverVideo: true,
  badge: 'Best Value Ayurvedic Kit 🌿',
  includes: [
    'Extend Herbal Delay Spray (50g)',
    'Pure Himalayan Shilajit Gold Resin (20g Jar)',
    'Ayurvedic Brass Measuring Spoon',
    'Discreet Satin Keepsake Pouch',
    '100% Plain Unmarked Outer Box Packaging'
  ]
};

export const EXTRA_CATALOG_PRODUCTS: Product[] = [
  {
    id: 'pt-silk-aloe-glide',
    name: 'Silk Touch Organic Aloe Glide (100ml)',
    tagline: 'pH-balanced water-soluble botanical lubricant for friction-free comfort',
    category: 'lubes',
    basePrice: 399,
    rating: 4.8,
    reviewsCount: 1960,
    badge: '100% Botanical',
    badgeType: 'green',
    isNewArrival: true,
    image: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451384/raftaar/images/aafomnjf20wsj2neik1m.jpg',
    description: 'Ultra-pure water-soluble glide enriched with organic Aloe Vera and Irish Seaweed. Zero parabens, zero glycerin, and 100% latex condom safe.',
    features: ['pH-balanced & gynecologist approved', 'Non-sticky & rinses cleanly with water', '100% latex condom compatible'],
    specs: { volume: '100ml Pump Bottle', ingredients: 'Organic Aloe Vera, Irish Seaweed, Vitamin E', safeForSkin: 'Dermatologically Tested' },
    packs: [
      { packSize: 1, label: 'Single Bottle (100ml)', price: 399, originalPrice: 599, discount: '33% OFF' },
      { packSize: 2, label: 'Twin Pack (200ml)', price: 699, originalPrice: 1198, discount: '42% OFF' }
    ],
    inStock: true,
    discreetPackagingGuaranteed: true
  },
  {
    id: 'pt-ashwagandha-ksm66',
    name: 'Raftaar Ashwagandha KSM-66 Capsules (60ct)',
    tagline: 'Full-spectrum root extract for stress relief, stamina & recovery',
    category: 'supplements',
    basePrice: 649,
    rating: 4.9,
    reviewsCount: 2140,
    badge: 'Clinically Studied',
    badgeType: 'green',
    isNewArrival: true,
    image: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451379/raftaar/images/lmt1lxxus5rknxhopcah.jpg',
    description: 'Standardized 600mg KSM-66 Ashwagandha root extract paired with Safed Musli and black pepper (Piperine) for peak bioavailability.',
    features: ['5% standardized Withanolides', 'Supports cortisol balance & deep sleep', '100% vegan capsules, zero fillers'],
    specs: { volume: '60 Veg Capsules', ingredients: 'KSM-66 Ashwagandha, Safed Musli, Piperine', safeForSkin: 'AYUSH & FSSAI Certified' },
    packs: [
      { packSize: 1, label: '1 Month Supply (60 Caps)', price: 649, originalPrice: 899, discount: '28% OFF' },
      { packSize: 2, label: '2 Month Supply (120 Caps)', price: 1149, originalPrice: 1798, discount: '36% OFF' }
    ],
    inStock: true,
    discreetPackagingGuaranteed: true
  },
  {
    id: 'pt-extend-pocket-mist',
    name: 'Extend Travel Pocket Mist (20g)',
    tagline: 'Compact travel-sized clove & mint endurance mist for on-the-go confidence',
    category: 'extend',
    basePrice: 349,
    rating: 4.7,
    reviewsCount: 890,
    badge: 'Travel Size',
    badgeType: 'blue',
    isBestseller: true,
    image: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451387/raftaar/images/joauovukdnaxnbrrnvhm.jpg',
    description: 'All the transfer-free power of Extend in an ultra-slim 20g pocket atomizer (~50 metered sprays). Ideal for weekend getaways.',
    features: ['TSA & pocket-friendly slim canister', '10-minute fast micro-absorption', 'Zero partner numbness'],
    specs: { volume: '20g (~50 sprays)', ingredients: 'Lavang Extract, Pudina Satva, Vitamin E', safeForSkin: 'AYUSH Approved' },
    packs: [
      { packSize: 1, label: 'Single Pocket Mist (20g)', price: 349, originalPrice: 499, discount: '30% OFF' },
      { packSize: 2, label: 'Twin Travel Pack (40g)', price: 629, originalPrice: 998, discount: '37% OFF' }
    ],
    inStock: true,
    discreetPackagingGuaranteed: true
  },
  {
    id: 'pt-shilajit-liquid-drops',
    name: 'Himalayan Shilajit Liquid Drops (30ml)',
    tagline: 'Fast-absorbing liquid Shilajit & Saffron elixir with calibrated glass dropper',
    category: 'supplements',
    basePrice: 899,
    rating: 4.8,
    reviewsCount: 1120,
    badge: 'Fast Absorption',
    badgeType: 'green',
    isNewArrival: true,
    image: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451389/raftaar/images/rernjlk8vpsetlabs996.jpg',
    description: 'Pre-dissolved pure Himalayan Shilajit enriched with Kashmiri Kesar (Saffron) for instant mixing in water, milk, or smoothies.',
    features: ['No spoon needed — calibrated dropper', 'Infused with pure Kashmiri Saffron', 'NABL lab tested for 0% heavy metals'],
    specs: { volume: '30ml Amber Dropper', ingredients: 'Purified Shilajit, Kashmiri Kesar, Gokshura', safeForSkin: 'AYUSH GMP Certified' },
    packs: [
      { packSize: 1, label: 'Single Bottle (30ml)', price: 899, originalPrice: 1299, discount: '31% OFF' },
      { packSize: 2, label: 'Pack of 2 (60ml)', price: 1599, originalPrice: 2598, discount: '38% OFF' }
    ],
    inStock: true,
    discreetPackagingGuaranteed: true
  },
  {
    id: 'pt-couples-date-night-box',
    name: 'Midnight Couples Date Night Ritual Box',
    tagline: 'Extend Spray + Silk Aloe Glide + Sensual Jasmine Massage Oil',
    category: 'couples',
    basePrice: 1599,
    rating: 4.9,
    reviewsCount: 740,
    badge: 'Couples Favorite',
    badgeType: 'red',
    isBestseller: true,
    image: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451375/raftaar/images/sp4kqcmpfjxodwjuufbl.jpg',
    description: 'A complete 3-piece luxury evening box designed for unhurried intimacy, smooth botanical glide, and relaxing aromatherapy.',
    features: ['3 full-size intimate essentials', 'Includes discreet satin storage pouch', 'Delivered in 100% plain outer carton'],
    specs: { volume: '3-Piece Gift Set', ingredients: 'Clove, Aloe Vera, Cold-Pressed Jasmine & Almond Oil', safeForSkin: 'Dermatologically Tested' },
    packs: [
      { packSize: 1, label: 'Complete 3-Piece Ritual Box', price: 1599, originalPrice: 2499, discount: '36% OFF' }
    ],
    inStock: true,
    discreetPackagingGuaranteed: true
  },
  {
    id: 'pt-warming-botanical-glide',
    name: 'Warming Ginger & Rose Intimate Glide (100ml)',
    tagline: 'Gentle warming sensation botanical lubricant for heightened sensitivity',
    category: 'lubes',
    basePrice: 449,
    rating: 4.7,
    reviewsCount: 620,
    badge: 'Gentle Warming',
    badgeType: 'red',
    isNewArrival: true,
    image: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451377/raftaar/images/sy2idpcbxzqfq8sd1npj.jpg',
    description: 'Water-based intimate glide with soothing Rose Damascena water and a mild natural ginger extract warmth—zero harsh menthol or synthetic dyes.',
    features: ['Subtle natural warming sensation', 'Non-staining & silicone-toy safe', 'Balanced intimate pH'],
    specs: { volume: '100ml Bottle', ingredients: 'Rose Water, Botanical Ginger Extract, Aloe Vera', safeForSkin: 'Paraben & Glycerin Free' },
    packs: [
      { packSize: 1, label: 'Single Bottle (100ml)', price: 449, originalPrice: 649, discount: '31% OFF' }
    ],
    inStock: true,
    discreetPackagingGuaranteed: true
  },
  {
    id: 'pt-stamina-max-gummies',
    name: 'Raftaar Stamina & Vitality Gummies (30ct)',
    tagline: 'Delicious Shilajit, Maca & Gokshura daily chews with zero added sugar',
    category: 'supplements',
    basePrice: 749,
    rating: 4.8,
    reviewsCount: 980,
    badge: 'Zero Sugar',
    badgeType: 'green',
    isNewArrival: true,
    image: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451384/raftaar/images/hqntuvvoneqza2njtu9w.jpg',
    description: 'Convenient daily Ayurvedic vitality gummies formulated with purified Shilajit, Peruvian Maca, and L-Arginine for natural energy.',
    features: ['Zero refined sugar — naturally sweetened', '1 gummy daily for sustained stamina', 'Lab-tested purity & potency'],
    specs: { volume: '30 Gummies Jar', ingredients: 'Shilajit, Maca Root, Gokshura, L-Arginine', safeForSkin: 'AYUSH & FSSAI Approved' },
    packs: [
      { packSize: 1, label: '1 Jar (30 Gummies)', price: 749, originalPrice: 999, discount: '25% OFF' },
      { packSize: 2, label: '2 Jars (60 Gummies)', price: 1349, originalPrice: 1998, discount: '32% OFF' }
    ],
    inStock: true,
    discreetPackagingGuaranteed: true
  }
];

export const ALL_PRODUCTS: Product[] = [...LAUNCH_PRODUCTS, DUO_BUNDLE_PRODUCT, ...EXTRA_CATALOG_PRODUCTS];

export function getProductById(id: string): Product | undefined {
  if (id === 'pt-rose-stimulator') return ALL_PRODUCTS.find((p) => p.id === 'pt-shilajit-gold');
  return ALL_PRODUCTS.find((p) => p.id === id);
}

// FUTURE EXPANSION PIPELINE (SHOWCASING UPCOMING INNOVATIONS)
export const PIPELINE_PRODUCTS: PipelineProduct[] = [
  {
    id: 'pipe-01',
    name: '404 Nano Thin Condoms (50 Microns)',
    tagline: 'Barely-there sensitivity with electronically tested leakproof strength.',
    category: 'Protection',
    expectedLaunch: 'Next Month',
    image: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451362/raftaar/images/zwtzhyr28gyeek0gbcin.jpg',
    badge: 'Coming Soon'
  },
  {
    id: 'pipe-02',
    name: 'Himalayan Pure Gold Shilajit Resin',
    tagline: '>75% active Fulvic Acid harvested from 18,000+ ft elevations.',
    category: 'Ayurvedic Vitality',
    expectedLaunch: 'Coming Soon',
    image: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451363/raftaar/images/ndgslpgabqtgdirh93vs.jpg',
    badge: 'In Lab Testing 🌿'
  },
  {
    id: 'pipe-03',
    name: 'Silk Touch Organic Aloe Lubricant',
    tagline: '100% water-soluble, pH balanced and gynecologist approved moisture.',
    category: 'Sensual Care',
    expectedLaunch: 'Coming Soon',
    image: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451364/raftaar/images/vtjwx7yumlulno60145f.jpg',
    badge: 'Under Formulation 💧'
  },
  {
    id: 'pipe-04',
    name: 'Midnight Spark Intimacy Conversation Deck',
    tagline: '150 thought-provoking, playful and adventurous prompt cards for couples.',
    category: 'Date Night Game',
    expectedLaunch: 'Coming Soon',
    image: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451364/raftaar/images/e7c28mk93wxbbkvq7rpx.jpg',
    badge: 'In Production 🎲'
  }
];

export const PRODUCTS = LAUNCH_PRODUCTS;

export const TESTIMONIALS = [
  {
    name: 'Aditya & Simran K.',
    location: 'Bandra, Mumbai',
    product: 'The Ayurvedic Power Duo Kit',
    rating: 5,
    date: 'Verified Buyer • 2 days ago',
    comment: 'Buying the Duo Kit was the best decision. The box arrived in a completely plain brown carton without any logos or labels. Both the Extend herbal spray and the Shilajit Gold resin are genuine top-tier Ayurvedic quality!',
    avatar: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451365/raftaar/images/ibyz3fyxtw0k3g3ctfez.jpg'
  },
  {
    name: 'Rajesh V.',
    location: 'Vastrapur, Ahmedabad',
    product: 'Extend Long Last Delay Spray',
    rating: 5,
    date: 'Verified Buyer • 5 days ago',
    comment: 'The Extend spray gave me an extra 18-20 minutes with zero numbness or burning feeling! Absorbs quickly and doesn’t transfer. Bank SMS showed PT Logistics.',
    avatar: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451366/raftaar/images/hsuuw8vhpabs55xnenja.jpg'
  },
  {
    name: 'Vikram & Pooja M.',
    location: 'Koramangala, Bangalore',
    product: 'Pure Himalayan Shilajit Gold Resin',
    rating: 5,
    date: 'Verified Buyer • 1 week ago',
    comment: 'The pure resin with 24K gold dust dissolved smoothly in warm milk. Within 10 days my energy, stamina, and physical vitality feel completely rejuvenated. Worth every single rupee.',
    avatar: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451366/raftaar/images/bytaxp9aergeusaf1kyw.jpg'
  }
];
