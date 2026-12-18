import { assetUrl } from '../utils/assetUrl';

export interface NavLink {
  label: string;
  href: string;
  id: string;
}

export interface SignatureDish {
  id: string;
  index: string;
  name: string;
  subtitle: string;
  description: string;
  samplePrice: string;
  image: string;
  alt: string;
}

export type MenuCategory =
  | 'Breakfast'
  | 'Dosa & Idli'
  | 'South Indian Meals'
  | 'Snacks'
  | 'Beverages'
  | 'Desserts';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  description: string;
  samplePrice: string;
  badge?: 'House Signature' | "Chef's Choice";
}

export interface GalleryItem {
  id: string;
  theme: string;
  caption: string;
  image: string;
  alt: string;
  layoutClass: string;
  aspectClass: string;
}

export const NAV_LINKS: NavLink[] = [
  { label: 'Home', href: '#hero', id: 'hero' },
  { label: 'The Story', href: '#cinematic-film', id: 'cinematic-film' },
  { label: 'Signatures', href: '#signatures', id: 'signatures' },
  { label: 'Gallery', href: '#gallery', id: 'gallery' },
  { label: 'Visit Us', href: '#contact', id: 'contact' },
];

export const SIGNATURE_DISHES: SignatureDish[] = [
  {
    id: 'masala-dosa',
    index: '01',
    name: 'Masala Dosa',
    subtitle: 'Golden Ghee Roast & Spiced Potato Palya',
    description:
      'Fermented heirloom rice and urad dal batter griddled crisp in pure clarified butter on a seasoned cast-iron tawa, folded around turmeric-kissed potato palya and served with freshly stone-ground coconut and roasted tomato chutneys.',
    samplePrice: '₹180*',
    image: assetUrl('/images/dish-masala-dosa.png'),
    alt: 'Crispy golden Masala Dosa served on a fresh banana leaf with coconut chutney, tomato chutney, and steaming sambar in brass bowls',
  },
  {
    id: 'filter-coffee',
    index: '02',
    name: 'Filter Coffee',
    subtitle: 'Chikmagalur Roast in Brass Davara-Tumbler',
    description:
      'Slow-dripped dark roast Chikmagalur Arabica decoction with a touch of chicory, hand-frothed with farm-fresh boiled milk and poured to a velvety crest in traditional hammered brass.',
    samplePrice: '₹75*',
    image: assetUrl('/images/dish-filter-coffee.png'),
    alt: 'Traditional South Indian filter coffee poured in a frothy golden stream between a brass davara and tumbler',
  },
  {
    id: 'idli-and-vada',
    index: '03',
    name: 'Idli and Vada',
    subtitle: 'Cloud-Light Steamed Rice Cakes & Crisp Fritter',
    description:
      'Pillowy steamed idlis paired with a golden-fried medu vada, served with aromatic drumstick sambar, house-roasted sesame-lentil milagai podi with warm ghee, and duo chutneys.',
    samplePrice: '₹140*',
    image: assetUrl('/images/dish-idli-vada.png'),
    alt: 'Fluffy white steamed South Indian idlis and crispy medu vada on a banana leaf with podi, chutneys, and sambar',
  },
  {
    id: 'south-indian-meals',
    index: '04',
    name: 'South Indian Meals',
    subtitle: 'Elai Sappadu Served on Fresh Banana Leaf',
    description:
      'A wholesome ceremonial platter of steamed Ponni rice, aromatic sambar, peppery rasam, seasonal kootu, crispy poriyal, cooling buttermilk, curd, crisp appalam, pickle, and warm payasam.',
    samplePrice: '₹290*',
    image: assetUrl('/images/dish-south-indian-meals.png'),
    alt: 'Traditional South Indian banana leaf meal with steamed rice, sambar, rasam, poriyal, avial, curd, appalam, and payasam',
  },
  {
    id: 'pongal',
    index: '05',
    name: 'Pongal',
    subtitle: 'Ghee-Tempered Rice & Moong Lentils',
    description:
      'Velvety slow-simmered rice and split yellow moong dal tempered in fragrant ghee with crushed black peppercorns, cumin seeds, fresh curry leaves, and roasted cashews.',
    samplePrice: '₹150*',
    image: assetUrl('/images/dish-pongal.png'),
    alt: 'Warm glistening Ven Pongal topped with golden cashews, whole black pepper, curry leaves, and ghee in a brass bowl',
  },
  {
    id: 'medu-vada',
    index: '06',
    name: 'Medu Vada',
    subtitle: 'Shatteringly Crisp Outside, Airy Inside',
    description:
      'Hand-whipped urad dal batter flecked with cracked Tellicherry black pepper, ginger, and curry leaves, shaped by hand and fried golden to order for an unmistakable crunch.',
    samplePrice: '₹120*',
    image: assetUrl('/images/dish-medu-vada.png'),
    alt: 'Golden crispy South Indian Medu Vadas served with white coconut chutney and steaming sambar',
  },
];

export const MENU_CATEGORIES: MenuCategory[] = [
  'Breakfast',
  'Dosa & Idli',
  'South Indian Meals',
  'Snacks',
  'Beverages',
  'Desserts',
];

export const MENU_ITEMS: MenuItem[] = [
  // Breakfast
  {
    id: 'bf-ven-pongal',
    name: 'Ghee Ven Pongal',
    category: 'Breakfast',
    description:
      'Slow-cooked Ponni rice and yellow moong dal tempered with whole black pepper, cumin, curry leaves, and golden cashews; served with brinjal gothsu & coconut chutney.',
    samplePrice: '₹150*',
    badge: 'House Signature',
  },
  {
    id: 'bf-rava-khichdi',
    name: 'Chow Chow Bath (Khara & Kesari)',
    category: 'Breakfast',
    description:
      'A beloved morning pairing of spiced vegetable rava upma scented with curry leaves alongside warm saffron-ghee pineapple kesari bath.',
    samplePrice: '₹165*',
  },
  {
    id: 'bf-poori-masala',
    name: 'Poori Masala',
    category: 'Breakfast',
    description:
      'Three puffed golden whole-wheat pooris served with gently spiced potato-onion bhaji tempered with mustard seeds and chana dal.',
    samplePrice: '₹155*',
  },
  {
    id: 'bf-appam-stew',
    name: 'Appam & Coconut Vegetable Stew',
    category: 'Breakfast',
    description:
      'Lacy-edged fermented rice hoppers with soft pillows at the centre, paired with delicate whole-spice coconut milk vegetable stew.',
    samplePrice: '₹190*',
    badge: "Chef's Choice",
  },
  {
    id: 'bf-idiyappam',
    name: 'Steamed Idiyappam & Kurma',
    category: 'Breakfast',
    description:
      'Delicate hand-pressed rice flour string hoppers steamed light and served with aromatic cashew-fennel vegetable kurma.',
    samplePrice: '₹170*',
  },

  // Dosa & Idli
  {
    id: 'di-masala-dosa',
    name: 'Crispy Masala Dosa',
    category: 'Dosa & Idli',
    description:
      'Golden crisp dosa brushed with clarified butter and filled with turmeric potato-onion palya, accompanied by three fresh chutneys and sambar.',
    samplePrice: '₹180*',
    badge: 'House Signature',
  },
  {
    id: 'di-mysore-masala',
    name: 'Mysore Ghee Masala Dosa',
    category: 'Dosa & Idli',
    description:
      'Crisp fermented crepe smeared with fiery roasted garlic-red chilli chutney inside, filled with spiced potato mash and generous farm ghee.',
    samplePrice: '₹195*',
    badge: "Chef's Choice",
  },
  {
    id: 'di-idli-vada-combo',
    name: 'Soft Idli and Vada',
    category: 'Dosa & Idli',
    description:
      'Two cloud-soft steamed idlis and one crisp medu vada served with house-ground sesame podi, melted ghee, coconut chutney, and sambar.',
    samplePrice: '₹140*',
    badge: 'House Signature',
  },
  {
    id: 'di-podi-thatte-idli',
    name: 'Ghee Podi Thatte Idli',
    category: 'Dosa & Idli',
    description:
      'Large plate-steamed pillowy idli drenched in aromatic melted ghee and dusted generously with hand-pounded lentil gunpowder.',
    samplePrice: '₹145*',
  },
  {
    id: 'di-onion-rava-dosa',
    name: 'Crisp Onion Rava Dosa',
    category: 'Dosa & Idli',
    description:
      'Lacy, shatteringly crisp semolina and rice batter dosa studded with caramelized onions, green chillies, cumin, and coriander.',
    samplePrice: '₹185*',
  },
  {
    id: 'di-set-dosa',
    name: 'Set Dosa & Vegetable Saagu',
    category: 'Dosa & Idli',
    description:
      'Three soft, spongy fermented griddle dosas paired with fragrant coconut-coriander vegetable saagu.',
    samplePrice: '₹160*',
  },

  // South Indian Meals
  {
    id: 'meals-elai-sappadu',
    name: 'Traditional South Indian Banana Leaf Meal',
    category: 'South Indian Meals',
    description:
      'Unlimited steamed rice with drumstick sambar, tomato-pepper rasam, avial, seasonal poriyal, kootu, curd, moru, crisp appalam, pickle, and warm payasam.',
    samplePrice: '₹290*',
    badge: 'House Signature',
  },
  {
    id: 'meals-mini-tiffin',
    name: 'Mahalaxshmi Royal Mini Meal',
    category: 'South Indian Meals',
    description:
      'Curated tasting platter featuring mini ghee pongal, one idli, mini masala dosa, medu vada, bisibele bath, curd rice, and warm sweet kesari.',
    samplePrice: '₹260*',
    badge: "Chef's Choice",
  },
  {
    id: 'meals-bisi-bele-bath',
    name: 'Ghee Bisi Bele Bath & Boondi',
    category: 'South Indian Meals',
    description:
      'Heirloom spiced lentil and rice medley simmered with tamarind, seasonal vegetables, and roasted masala, topped with crunchy spiced boondi.',
    samplePrice: '₹175*',
  },
  {
    id: 'meals-curd-rice',
    name: 'Tempered Bagala Bath (Curd Rice)',
    category: 'South Indian Meals',
    description:
      'Cool creamy yogurt-folded rice tempered with mustard seeds, green chillies, fresh ginger, pomegranate jewels, and served with mango avakkai.',
    samplePrice: '₹145*',
  },
  {
    id: 'meals-puliyogare',
    name: 'Temple-Style Puliyogare',
    category: 'South Indian Meals',
    description:
      'Fragrant tamarind rice infused with roasted sesame, peanuts, jaggery, and house-pounded spiced puliyogare gojju.',
    samplePrice: '₹155*',
  },

  // Snacks
  {
    id: 'snk-medu-vada',
    name: 'Crispy Medu Vada (2 Pcs)',
    category: 'Snacks',
    description:
      'Golden hand-shaped urad dal fritters seasoned with crushed black pepper, ginger, and curry leaves, served with coconut chutney and sambar.',
    samplePrice: '₹120*',
    badge: 'House Signature',
  },
  {
    id: 'snk-maddur-vada',
    name: 'Crispy Maddur Vada',
    category: 'Snacks',
    description:
      'Flat, ultra-crisp savoury rice-semolina patties studded with sliced shallots, roasted cashews, curry leaves, and fresh grated coconut.',
    samplePrice: '₹115*',
  },
  {
    id: 'snk-vazhaipoo-vadai',
    name: 'Masala Paruppu Vadai',
    category: 'Snacks',
    description:
      'Coarsely ground chana dal fritters spiced with fennel seeds, red chillies, and fresh mint leaves, fried crisp for evening tea.',
    samplePrice: '₹110*',
  },
  {
    id: 'snk-bajji-platter',
    name: 'Assorted Banana & Chilli Bajji',
    category: 'Snacks',
    description:
      'Raw plantain and mild Bhavnagri chillies dipped in spiced gram flour batter, served crisp with tangy tamarind-mint chutney.',
    samplePrice: '₹130*',
  },
  {
    id: 'snk-punugulu',
    name: 'Andhra Bonda & Ginger Chutney',
    category: 'Snacks',
    description:
      'Golden fermented-batter dumplings crisp on the edges and soft within, paired with sweet-fiery roasted ginger chutney.',
    samplePrice: '₹125*',
  },

  // Beverages
  {
    id: 'bev-filter-coffee',
    name: 'Madras Brass Filter Coffee',
    category: 'Beverages',
    description:
      'Traditional slow-dripped dark roast Arabica decoction frothed with rich milk and served steaming in a brass davara and tumbler.',
    samplePrice: '₹75*',
    badge: 'House Signature',
  },
  {
    id: 'bev-spiced-buttermilk',
    name: 'Neer Mor (Spiced Buttermilk)',
    category: 'Beverages',
    description:
      'Chilled hand-churned buttermilk infused with crushed ginger, green chilli, curry leaves, coriander, and roasted cumin.',
    samplePrice: '₹80*',
  },
  {
    id: 'bev-panakam',
    name: 'Traditional Jaggery Panakam',
    category: 'Beverages',
    description:
      'Cooling heritage refresher of organic palm jaggery, dry ginger, crushed green cardamom, and a whisper of holy basil.',
    samplePrice: '₹85*',
    badge: "Chef's Choice",
  },
  {
    id: 'bev-nannari-sarbath',
    name: 'Nannari Root & Lemon Sarbath',
    category: 'Beverages',
    description:
      'Aromatic wild sarsaparilla root syrup shaken over crushed ice with fresh lime juice and soaked sweet basil seeds.',
    samplePrice: '₹95*',
  },
  {
    id: 'bev-masala-chai',
    name: 'Cardamom & Ginger Chai',
    category: 'Beverages',
    description:
      'Assam tea leaves simmered with crushed green cardamom pods, fresh ginger root, and whole milk.',
    samplePrice: '₹70*',
  },

  // Desserts
  {
    id: 'des-palada-payasam',
    name: 'Warm Palada Payasam',
    category: 'Desserts',
    description:
      'Slow-reduced milk pudding simmered with delicate rice ada ribbons, golden cardamom, and ghee-roasted cashews and raisins.',
    samplePrice: '₹135*',
    badge: 'House Signature',
  },
  {
    id: 'des-mysore-pak',
    name: 'Ghee Mysore Pak',
    category: 'Desserts',
    description:
      'Melt-in-the-mouth heirloom gram flour fudge whipped with fragrant golden ghee until porous and warm.',
    samplePrice: '₹125*',
    badge: "Chef's Choice",
  },
  {
    id: 'des-rava-kesari',
    name: 'Saffron Pineapple Kesari',
    category: 'Desserts',
    description:
      'Golden semolina confection cooked with Kashmiri saffron strands, sweet ripe pineapple, cardamom, and warm ghee.',
    samplePrice: '₹115*',
  },
  {
    id: 'des-sakkarai-pongal',
    name: 'Chakkara Pongal',
    category: 'Desserts',
    description:
      'Festive sweet rice and moong dal simmered in dark palm jaggery, pure ghee, edible camphor aroma, and toasted cashews.',
    samplePrice: '₹125*',
  },
  {
    id: 'des-elaneer-payasam',
    name: 'Chilled Tender Coconut Payasam',
    category: 'Desserts',
    description:
      'Silky chilled coconut milk reduction folded with delicate ribbons of tender elaneer coconut and toasted pistachios.',
    samplePrice: '₹145*',
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-ambience',
    theme: 'Restaurant Ambience',
    caption: 'Warm teak tables, cane chairs, and antique brass lamps bathed in quiet morning light.',
    image: assetUrl('/images/gallery-ambience.png'),
    alt: 'Warm modern South Indian restaurant interior with teak wood tables, woven cane chairs, and brass pendant lamps',
    layoutClass: 'md:col-span-7',
    aspectClass: 'aspect-[16/10]',
  },
  {
    id: 'gal-family',
    theme: 'Families Enjoying Meals',
    caption: 'Three generations gathered around morning dosas, idlis, and brass filter coffee.',
    image: assetUrl('/images/gallery-family-dining.png'),
    alt: 'Multi-generational Indian family enjoying a traditional South Indian breakfast together at a sunlit wooden table',
    layoutClass: 'md:col-span-5',
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'gal-meals',
    theme: 'Traditional Presentation',
    caption: 'Ceremonial Elai Sappadu served in time-honoured sequence on fresh banana leaves.',
    image: assetUrl('/images/dish-south-indian-meals.png'),
    alt: 'Traditional South Indian banana leaf meal with rice, sambar, rasam, curries, and payasam',
    layoutClass: 'md:col-span-4',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'gal-prep',
    theme: 'Freshly Prepared Dishes',
    caption: 'Concentric ribbons of fermented rice batter swirled crisp on a roaring cast-iron tawa.',
    image: assetUrl('/images/craft-tawa-dosa.png'),
    alt: 'Fresh dosa batter being swirled onto a hot cast-iron tawa with sizzling golden edges',
    layoutClass: 'md:col-span-4',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'gal-coffee',
    theme: 'Filter Coffee Ritual',
    caption: 'The unmistakable arc and frothy crest of fresh Chikmagalur brass filter coffee.',
    image: assetUrl('/images/dish-filter-coffee.png'),
    alt: 'Traditional South Indian filter coffee poured from brass davara to tumbler',
    layoutClass: 'md:col-span-4',
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'gal-hospitality',
    theme: 'Warm Hospitality',
    caption: 'Steaming sambar and seasonal accompaniments ladled fresh by hand at your table.',
    image: assetUrl('/images/craft-banana-leaf.png'),
    alt: 'Chef serving steaming traditional South Indian dishes with a brass ladle onto a fresh green banana leaf',
    layoutClass: 'md:col-span-6',
    aspectClass: 'aspect-[16/10]',
  },
  {
    id: 'gal-chutneys',
    theme: 'Stone-Ground Chutneys',
    caption: 'Coconut, roasted tomato, and fresh mint chutneys beside simmering drumstick sambar.',
    image: assetUrl('/images/craft-chutneys-sambar.png'),
    alt: 'Freshly ground South Indian chutneys and simmering sambar in brass bowls',
    layoutClass: 'md:col-span-6',
    aspectClass: 'aspect-[16/10]',
  },
];

export const CONTACT_INFO = {
  addressLine1: '[Street Address Placeholder, Heritage Quarter]',
  addressLine2: '[City, State – 000000, India (Sample Location)]',
  phone: '[+91 00000 00000 — Contact Number Placeholder]',
  email: '[reservations@mahalaxshmicafe-placeholder.example]',
  hoursWeekday: 'Mon – Fri: [07:00 AM – 10:30 PM — Sample Hours]',
  hoursWeekend: 'Sat – Sun: [06:30 AM – 11:00 PM — Sample Hours]',
  mapNote: 'Google Maps Embed Placeholder — Replace with verified Google Maps iframe & coordinates before launch.',
};
