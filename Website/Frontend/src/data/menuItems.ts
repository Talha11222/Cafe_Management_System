export type MenuCategory = "Hot Coffee" | "Iced Coffee" | "Pastries" | "Specials";

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  collectionLabel: string;
  description: string;
  notes: string[];
  price: number;
  rating: number;
  reviewCount: number;
  image: string;
  tag: string;
  available: boolean;
  popular?: boolean;
}

export const menuItems: MenuItem[] = [
  {
    id: "cappuccino",
    name: "Classic Cappuccino",
    category: "Hot Coffee",
    collectionLabel: "OUR CLASSICS",
    description:
      "Double ristretto of Ethiopian Yirgacheffe balanced with silky micro-foam and cocoa dust.",
    notes: ["18g Double Shot", "Velvet Micro-Foam", "Dark Cocoa"],
    price: 650,
    rating: 4.9,
    reviewCount: 418,
    image:
      "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=1200&q=90",
    tag: "BESTSELLER",
    available: true,
    popular: true,
  },
  {
    id: "latte",
    name: "Velvet Caramel Latte",
    category: "Hot Coffee",
    collectionLabel: "MILK COLLECTION",
    description:
      "Smooth single-origin espresso folded into steamed Jersey milk with house-torched brown sugar caramel.",
    notes: ["Single-Origin", "Burnt Caramel", "Silky Milk"],
    price: 700,
    rating: 4.9,
    reviewCount: 356,
    image:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=1200&q=90",
    tag: "SMOOTH & SILKY",
    available: true,
    popular: true,
  },
  {
    id: "mocha",
    name: "Signature Dark Mocha",
    category: "Specials",
    collectionLabel: "CHOCOLATE COLLECTION",
    description:
      "Rich espresso layered with 72% Madagascar dark chocolate ganache and toasted hazelnut cream.",
    notes: ["72% Dark Cacao", "Double Espresso", "Sea Salt"],
    price: 800,
    rating: 4.8,
    reviewCount: 289,
    image:
      "https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?auto=format&fit=crop&w=1200&q=90",
    tag: "HOUSE SIGNATURE",
    available: true,
    popular: true,
  },
  {
    id: "espresso",
    name: "Double Espresso",
    category: "Hot Coffee",
    collectionLabel: "PURE ESPRESSO",
    description:
      "An intense, syrupy double shot pulled at 9 bars with notes of roasted almond, plum, and dark cacao.",
    notes: ["9-Bar Extraction", "Roasted Almond", "Velvet Crema"],
    price: 450,
    rating: 4.9,
    reviewCount: 214,
    image:
      "https://images.unsplash.com/photo-1748295600393-5314e7009c9b?auto=format&fit=crop&w=1200&q=90",
    tag: "BOLD & INTENSE",
    available: true,
  },
  {
    id: "cold-brew",
    name: "18-Hour Cold Brew",
    category: "Iced Coffee",
    collectionLabel: "COLD COLLECTION",
    description:
      "Slow-steeped coarse Colombian roast served over crystal block ice with a whisper of orange peel.",
    notes: ["18h Steep", "Low Acidity", "Citrus Zest"],
    price: 700,
    rating: 4.8,
    reviewCount: 263,
    image:
      "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=1200&q=90",
    tag: "REFRESHING",
    available: true,
  },
  {
    id: "iced-spanish-latte",
    name: "Iced Spanish Latte",
    category: "Iced Coffee",
    collectionLabel: "COLD COLLECTION",
    description:
      "Chilled double espresso poured over spiced condensed milk, oat cream, and crushed ice.",
    notes: ["Cardamom Spice", "Condensed Milk", "Double Shot"],
    price: 750,
    rating: 4.9,
    reviewCount: 304,
    image:
      "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=1200&q=90",
    tag: "CROWD FAVORITE",
    available: true,
  },
  {
    id: "saffron-cortado",
    name: "Saffron Honey Cortado",
    category: "Specials",
    collectionLabel: "SEASONAL RESERVE",
    description:
      "Equal parts ristretto and warm milk infused with Kashmiri saffron threads and wildflower honey.",
    notes: ["Kashmiri Saffron", "Wild Honey", "Equal Parts"],
    price: 780,
    rating: 5.0,
    reviewCount: 142,
    image:
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1200&q=90",
    tag: "LIMITED BATCH",
    available: true,
  },
  {
    id: "pistachio-croissant",
    name: "Roasted Pistachio Croissant",
    category: "Pastries",
    collectionLabel: "ARTISAN BAKERY",
    description:
      "72-hour laminated French butter pastry filled with Sicilian pistachio frangipane and crushed nuts.",
    notes: ["Cultured Butter", "Pistachio Cream", "Baked Dawn"],
    price: 620,
    rating: 4.9,
    reviewCount: 198,
    image:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1200&q=90",
    tag: "FRESHLY BAKED",
    available: true,
  },
  {
    id: "tiramisu-tart",
    name: "Espresso Tiramisu Tart",
    category: "Pastries",
    collectionLabel: "ARTISAN BAKERY",
    description:
      "Crisp dark chocolate shell layered with espresso-soaked sponge and whipped mascarpone cream.",
    notes: ["Mascarpone", "Espresso Soak", "70% Cacao"],
    price: 740,
    rating: 4.8,
    reviewCount: 165,
    image:
      "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=1200&q=90",
    tag: "CHEF PAIRING",
    available: true,
  },
];

export interface ReviewItem {
  id: string;
  name: string;
  role: string;
  rating: number;
  date: string;
  drink: string;
  quote: string;
  avatarInitials: string;
}

export const customerReviews: ReviewItem[] = [
  {
    id: "rev-1",
    name: "Amina Tariq",
    role: "Architectural Designer",
    rating: 5,
    date: "2 days ago",
    drink: "Classic Cappuccino",
    quote:
      "The dark-wood calm and the precision of their ristretto pour make BODRON my morning studio away from the studio. Every cup tastes intentional.",
    avatarInitials: "AT",
  },
  {
    id: "rev-2",
    name: "Zainab & Omar",
    role: "Weekend Regulars",
    rating: 5,
    date: "Last week",
    drink: "Signature Dark Mocha",
    quote:
      "Finally a café that treats dark chocolate and espresso with equal respect. Warm lighting, zero rush, and pastries still crisp at noon.",
    avatarInitials: "ZO",
  },
  {
    id: "rev-3",
    name: "Daniel Mercer",
    role: "Specialty Roaster & Critic",
    rating: 5,
    date: "2 weeks ago",
    drink: "Saffron Honey Cortado",
    quote:
      "Cleanest 9-bar extraction in town. The crema holds its sweetness all the way to the bottom of the porcelain.",
    avatarInitials: "DM",
  },
  {
    id: "rev-4",
    name: "Hira Mansoor",
    role: "Creative Director",
    rating: 5,
    date: "3 weeks ago",
    drink: "18-Hour Cold Brew",
    quote:
      "Smooth, chocolatey, zero bitterness. We booked BODRON's mobile espresso bar for our gallery opening and guests are still talking about it.",
    avatarInitials: "HM",
  },
];

export interface BlogPost {
  id: string;
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  readTime: string;
  date: string;
  image: string;
  author: string;
  content: string[];
}

export const blogPosts: BlogPost[] = [
  {
    id: "blog-1",
    slug: "why-water-chemistry-changes-your-espresso",
    category: "ROAST & SCIENCE",
    title: "Why Water Chemistry Matters More Than Your Grinder",
    excerpt:
      "98% of a pour-over is water. Inside BODRON's remineralization bar and how magnesium unlocks caramel sweetness.",
    readTime: "4 min read",
    date: "Dec 12, 2026",
    image:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=85",
    author: "Tariq Mahmood, Head Roaster",
    content: [
      "Most home brewers obsess over burr geometry while overlooking the solvent doing 98% of the work. Too much bicarbonate flattens bright Ethiopian florals into chalk; too little leaves espresso sharp and hollow.",
      "At BODRON, we strip municipal water via reverse osmosis and remineralize to 45 ppm magnesium and 35 ppm bicarbonate—the sweet spot that hugs dark chocolate notes without muting origin clarity.",
    ],
  },
  {
    id: "blog-2",
    slug: "harvest-notes-yirgacheffe-lot-14",
    category: "ORIGIN DISPATCH",
    title: "Harvest Notes: High-Altitude Yirgacheffe Lot 14",
    excerpt:
      "At 2,150 meters above sea level, slow-ripening cherries develop jasmine aromatics and a honeyed apricot finish.",
    readTime: "5 min read",
    date: "Nov 28, 2026",
    image:
      "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1200&q=85",
    author: "Sanaullah Khan, Green Buyer",
    content: [
      "Every autumn we cup forty-plus micro-lots before locking our winter espresso base. Lot 14 stood out immediately on the cupping table for its syrupy body even at a light-medium roast.",
      "Roasted in small 12kg batches on our cast-iron drum roaster, it anchors our Classic Cappuccino and Double Espresso all season.",
    ],
  },
  {
    id: "blog-3",
    slug: "designing-a-third-place-for-slow-mornings",
    category: "CULTURE & SPACE",
    title: "Designing a Café for Unhurried Conversation",
    excerpt:
      "Why we chose smoked walnut, warm amber pendants, and acoustic plaster over bright white minimalism.",
    readTime: "3 min read",
    date: "Nov 10, 2026",
    image:
      "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=85",
    author: "Nadia Qureshi, Founder",
    content: [
      "A great coffeehouse should lower your shoulders the moment the door closes behind you. We tuned our lighting to 2400K candlelight warmth and kept music vinyl-warm and conversational.",
      "Whether you're reading at the window counter or catching up over a pistachio croissant, every surface is crafted to age gracefully.",
    ],
  },
];
