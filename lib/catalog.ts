import type { StaticImageData } from 'next/image';

import heroEditorialImg from '@/src/assets/images/hero_editorial_1796628532363.jpg';
import outerwearCoatImg from '@/src/assets/images/outerwear_coat_1796628532695.jpg';
import knitwearMenswearImg from '@/src/assets/images/knitwear_menswear_1796628534164.jpg';
import silkDressImg from '@/src/assets/images/silk_dress_1796628532919.jpg';
import menTailoredJacketImg from '@/src/assets/images/men_tailored_jacket_1796628533553.jpg';
import womenBlazerImg from '@/src/assets/images/women_blazer_1796628534119.jpg';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductReview {
  author: string;
  rating: number;
  comment: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  gender: 'women' | 'men';
  category: string;
  price: number;
  originalPrice: number | null;
  rating: number;
  reviewsCount: number;
  image: StaticImageData;
  gallery: StaticImageData[];
  sizes: string[];
  colors: ProductColor[];
  badge: string | null;
  trending: boolean;
  bestseller: boolean;
  description: string;
  details: string[];
  reviews: ProductReview[];
}

export const HERO_IMAGE = heroEditorialImg;

export const FEATURED_CAPSULES = [
  {
    title: 'Tailored Outerwear',
    subtitle: 'Double-faced wool & trench silhouettes',
    href: '/women',
    image: outerwearCoatImg,
    alt: 'Tailored Outerwear Capsule',
  },
  {
    title: 'Monochrome Knitwear',
    subtitle: 'Grade-A Mongolian cashmere & merino',
    href: '/men',
    image: knitwearMenswearImg,
    alt: 'Cashmere Knitwear Edit',
  },
  {
    title: 'Evening & Silk Edit',
    subtitle: 'Fluid champagne bias-cut dresses',
    href: '/women',
    image: silkDressImg,
    alt: 'Evening Silk Edit',
  },
];

export const WOMEN_CATEGORIES = [
  'All',
  'Tops',
  'Dresses',
  'Shirts',
  'Jeans',
  'Trousers',
  'Skirts',
  'Hoodies',
  'Jackets',
  'Traditional Wear',
  'Accessories',
];

export const MEN_CATEGORIES = [
  'All',
  'T-Shirts',
  'Shirts',
  'Jeans',
  'Trousers',
  'Hoodies',
  'Jackets',
  'Traditional Wear',
  'Accessories',
];

export const PRODUCTS: Product[] = [
  {
    id: 'w-coat-01',
    sku: 'SV-AW26-01',
    name: 'Double-Faced Wool Overcoat',
    gender: 'women',
    category: 'Jackets',
    price: 95000,
    originalPrice: 118000,
    rating: 4.9,
    reviewsCount: 48,
    image: outerwearCoatImg,
    gallery: [outerwearCoatImg, womenBlazerImg, knitwearMenswearImg],
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Camel', hex: '#C8B9A6' },
      { name: 'Obsidian', hex: '#141414' },
      { name: 'Stone', hex: '#C4C7C7' },
    ],
    badge: 'New',
    trending: true,
    bestseller: true,
    description:
      'Cut from double-faced Italian virgin wool for weightless warmth, this architectural overcoat features softly dropped shoulders, horn button closures, and deep welt pockets.',
    details: [
      '100% RWS-certified Italian virgin wool (620 gsm)',
      'Relaxed tailored silhouette; take your normal size',
      'Horn button closure and internal chest pocket',
      'Dry clean only; shipped in organic cotton garment bag',
    ],
    reviews: [
      {
        author: 'Claire D.',
        rating: 5,
        comment:
          'Impeccable drape and warm without feeling heavy. The camel tone matches every neutral in my wardrobe.',
      },
      {
        author: 'Marcus L.',
        rating: 5,
        comment: 'Bought as a gift and the tailoring details are remarkable.',
      },
    ],
  },
  {
    id: 'm-jkt-01',
    sku: 'SV-AW26-02',
    name: 'Cropped Wool Atelier Jacket',
    gender: 'men',
    category: 'Jackets',
    price: 78500,
    originalPrice: null,
    rating: 4.8,
    reviewsCount: 36,
    image: menTailoredJacketImg,
    gallery: [menTailoredJacketImg, knitwearMenswearImg, outerwearCoatImg],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Obsidian', hex: '#141414' },
      { name: 'Slate', hex: '#444748' },
    ],
    badge: 'New',
    trending: true,
    bestseller: false,
    description:
      'Boxy cropped silhouette tailored in structured virgin wool melton with concealed corozo buttons and crisp felled seams.',
    details: [
      '100% Italian wool melton with cupro sleeve lining',
      'Cropped waist length with clean collar stand',
      'Concealed placket and twin jetted pockets',
      'Dry clean recommended',
    ],
    reviews: [
      {
        author: 'Julian V.',
        rating: 5,
        comment: 'Holds its architectural shape even after months of regular wear.',
      },
    ],
  },
  {
    id: 'w-drs-01',
    sku: 'SV-AW26-03',
    name: 'Champagne Bias Silk Slip Dress',
    gender: 'women',
    category: 'Dresses',
    price: 58900,
    originalPrice: 72500,
    rating: 4.9,
    reviewsCount: 64,
    image: silkDressImg,
    gallery: [silkDressImg, outerwearCoatImg, womenBlazerImg],
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Champagne', hex: '#E8DCCF' },
      { name: 'Noir', hex: '#141414' },
    ],
    badge: '-19%',
    trending: true,
    bestseller: true,
    description:
      'Cut on the bias from 22-momme mulberry silk charmeuse so the fabric skims cleanly along the figure with a liquid lustre.',
    details: [
      '100% 22-momme mulberry silk charmeuse',
      'Bias cut for fluid movement without elastane',
      'French seams and adjustable fine rouleau straps',
      'Specialist dry clean only',
    ],
    reviews: [
      {
        author: 'Camille M.',
        rating: 5,
        comment: 'The drape rivals couture houses. Effortless from gallery opening to dinner.',
      },
    ],
  },
  {
    id: 'm-sht-01',
    sku: 'SV-AW26-04',
    name: 'Organic Cotton Poplin Overshirt',
    gender: 'men',
    category: 'Shirts',
    price: 37800,
    originalPrice: null,
    rating: 4.7,
    reviewsCount: 29,
    image: knitwearMenswearImg,
    gallery: [knitwearMenswearImg, menTailoredJacketImg],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Ivory', hex: '#FAF9F6' },
      { name: 'Charcoal', hex: '#313030' },
    ],
    badge: 'New',
    trending: false,
    bestseller: true,
    description:
      'Crisp high-density organic cotton poplin overshirt designed to layer smoothly over fine-gauge cashmere knitwear.',
    details: [
      '100% GOTS-certified organic long-staple cotton',
      'Mother-of-pearl buttons with gusseted side hems',
      'Relaxed layering fit',
      'Machine wash cold gentle cycle',
    ],
    reviews: [
      {
        author: 'Daniel R.',
        rating: 5,
        comment: 'Substantial handfeel and clean collar structure.',
      },
    ],
  },
  {
    id: 'w-blz-01',
    sku: 'SV-AW26-05',
    name: 'Structured Double-Breasted Blazer',
    gender: 'women',
    category: 'Jackets',
    price: 82500,
    originalPrice: null,
    rating: 4.9,
    reviewsCount: 52,
    image: womenBlazerImg,
    gallery: [womenBlazerImg, outerwearCoatImg, silkDressImg],
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Obsidian', hex: '#141414' },
      { name: 'Sand', hex: '#D8C3B2' },
    ],
    badge: null,
    trending: true,
    bestseller: true,
    description:
      'Architectural peak-lapel double-breasted blazer with soft canvas chest construction and elongated tailoring proportions.',
    details: [
      '96% virgin wool, 4% silk Barathea weave',
      'Half-canvas tailored chest with silk-blend lining',
      'Working four-button surgeon cuffs',
      'Dry clean only',
    ],
    reviews: [
      {
        author: 'Elena L.',
        rating: 5,
        comment: 'Fits true to size and came in plastic-free linen garment packaging.',
      },
    ],
  },
  {
    id: 'm-hd-01',
    sku: 'SV-AW26-06',
    name: 'Heavyweight Loopback Hoodie',
    gender: 'men',
    category: 'Hoodies',
    price: 40500,
    originalPrice: 49000,
    rating: 4.8,
    reviewsCount: 41,
    image: knitwearMenswearImg,
    gallery: [knitwearMenswearImg, menTailoredJacketImg],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Stone', hex: '#C4C7C7' },
      { name: 'Black', hex: '#141414' },
    ],
    badge: '-17%',
    trending: false,
    bestseller: true,
    description:
      '520 gsm organic loopback French terry hoodie knitted in Portugal with double-layered hood and zero external branding.',
    details: [
      '100% 520 gsm organic Portuguese cotton loopback',
      'Dropped shoulder with structured rib cuffs',
      'Pre-shrunk enzyme wash finish',
      'Cold gentle wash inside out',
    ],
    reviews: [
      {
        author: 'Arthur K.',
        rating: 5,
        comment: 'Heavy, structured drape without feeling stiff.',
      },
    ],
  },
  {
    id: 'w-skt-01',
    sku: 'SV-AW26-07',
    name: 'Pleated Sand Midi Skirt',
    gender: 'women',
    category: 'Skirts',
    price: 46200,
    originalPrice: null,
    rating: 4.7,
    reviewsCount: 23,
    image: silkDressImg,
    gallery: [silkDressImg, womenBlazerImg],
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Sand', hex: '#D8C3B2' },
      { name: 'Black', hex: '#141414' },
    ],
    badge: 'New',
    trending: true,
    bestseller: false,
    description:
      'Sunburst-pleated mid-calf skirt woven in fluid matte crêpe that holds crisp vertical pleats in motion.',
    details: [
      '100% fluid Japanese triacetate crêpe',
      'Concealed side zip with clean waistband',
      'Mid-calf architectural length',
      'Dry clean to preserve pleating',
    ],
    reviews: [
      {
        author: 'Nadia S.',
        rating: 5,
        comment: 'Moves beautifully and pairs cleanly with cashmere knitwear.',
      },
    ],
  },
  {
    id: 'm-trd-01',
    sku: 'SV-AW26-08',
    name: 'Linen Mandarin Collar Kurta',
    gender: 'men',
    category: 'Traditional Wear',
    price: 51800,
    originalPrice: null,
    rating: 4.9,
    reviewsCount: 19,
    image: knitwearMenswearImg,
    gallery: [knitwearMenswearImg, menTailoredJacketImg],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Cream', hex: '#F4F3F1' },
      { name: 'Taupe', hex: '#6C5B4D' },
    ],
    badge: null,
    trending: false,
    bestseller: false,
    description:
      'Minimalist mandarin-collar kurta tailored in breathable Belgian flax linen with concealed horn placket and side vents.',
    details: [
      '100% pure Belgian flax linen',
      'Fine hand-finished mandarin collar and concealed placket',
      'Breathable unlined weave for warm climates',
      'Gentle cold wash or dry clean',
    ],
    reviews: [
      {
        author: 'Hamza T.',
        rating: 5,
        comment: 'Refined cut and airy linen texture.',
      },
    ],
  },
  {
    id: 'w-top-01',
    sku: 'SV-AW26-09',
    name: 'Fine Ribbed Merino Knit Top',
    gender: 'women',
    category: 'Tops',
    price: 30800,
    originalPrice: null,
    rating: 4.8,
    reviewsCount: 31,
    image: womenBlazerImg,
    gallery: [womenBlazerImg, outerwearCoatImg],
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Black', hex: '#141414' },
      { name: 'Ivory', hex: '#FAF9F6' },
    ],
    badge: null,
    trending: false,
    bestseller: false,
    description:
      'Second-skin fine-gauge extra-fine merino wool knit top designed for effortless layering under tailored blazers and overcoats.',
    details: [
      '100% extra-fine Australian merino wool (18 gauge)',
      'Subtle vertical rib tension',
      'Clean crewneck finish',
      'Hand wash cold flat dry',
    ],
    reviews: [
      {
        author: 'Claire D.',
        rating: 5,
        comment: 'Soft against the skin and holds shape all day.',
      },
    ],
  },
  {
    id: 'w-sht-01',
    sku: 'SV-AW26-10',
    name: 'Silk Crepe Relaxed Shirt',
    gender: 'women',
    category: 'Shirts',
    price: 49000,
    originalPrice: 60200,
    rating: 4.8,
    reviewsCount: 27,
    image: silkDressImg,
    gallery: [silkDressImg, womenBlazerImg],
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [{ name: 'Ivory', hex: '#FAF9F6' }],
    badge: '-19%',
    trending: false,
    bestseller: false,
    description:
      'Matte silk crêpe de chine button-down shirt with concealed front placket and slightly elongated cuffs.',
    details: [
      '100% mulberry silk crêpe de chine',
      'Concealed mother-of-pearl button placket',
      'Curved shirttail hem',
      'Dry clean only',
    ],
    reviews: [],
  },
  {
    id: 'w-trs-01',
    sku: 'SV-AW26-11',
    name: 'High-Waist Wide Wool Trousers',
    gender: 'women',
    category: 'Trousers',
    price: 53200,
    originalPrice: null,
    rating: 4.9,
    reviewsCount: 44,
    image: womenBlazerImg,
    gallery: [womenBlazerImg, outerwearCoatImg],
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Obsidian', hex: '#141414' },
      { name: 'Taupe', hex: '#6C5B4D' },
    ],
    badge: null,
    trending: false,
    bestseller: true,
    description:
      'Full-length high-rise tailored trousers with twin front pleats and pressed center creases for a clean architectural leg line.',
    details: [
      '100% Italian worsted virgin wool',
      'Double front pleats and extended tab closure',
      'Half-lined to the knee in cupro',
      'Dry clean only',
    ],
    reviews: [],
  },
  {
    id: 'w-trd-01',
    sku: 'SV-AW26-12',
    name: 'Embroidered Raw Silk Ensemble',
    gender: 'women',
    category: 'Traditional Wear',
    price: 72800,
    originalPrice: null,
    rating: 4.9,
    reviewsCount: 18,
    image: outerwearCoatImg,
    gallery: [outerwearCoatImg, silkDressImg],
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [{ name: 'Sand', hex: '#D8C3B2' }],
    badge: 'Limited',
    trending: false,
    bestseller: false,
    description:
      'Artisanal tone-on-tone hand-embroidered raw silk tunic paired with fluid straight-leg silk trousers.',
    details: [
      '100% handloom raw silk with tonal resham embroidery',
      'Two-piece tailored tunic and trouser set',
      'Breathable cotton voile lining',
      'Specialist dry clean only',
    ],
    reviews: [],
  },
  {
    id: 'w-jns-01',
    sku: 'SV-AW26-13',
    name: 'Selvedge Wide-Leg Studio Jeans',
    gender: 'women',
    category: 'Jeans',
    price: 44500,
    originalPrice: null,
    rating: 4.7,
    reviewsCount: 21,
    image: outerwearCoatImg,
    gallery: [outerwearCoatImg, womenBlazerImg],
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [{ name: 'Obsidian', hex: '#141414' }],
    badge: null,
    trending: false,
    bestseller: false,
    description:
      '13.5 oz Japanese non-stretch selvedge denim cut with a clean high waist and architectural wide leg.',
    details: [
      '100% Japanese organic cotton selvedge denim',
      'Antique nickel hardware and tonal stitching',
      'Cold wash separately inside out',
    ],
    reviews: [],
  },
  {
    id: 'w-hd-01',
    sku: 'SV-AW26-14',
    name: 'Cashmere Blend Draped Hoodie',
    gender: 'women',
    category: 'Hoodies',
    price: 48000,
    originalPrice: null,
    rating: 4.8,
    reviewsCount: 16,
    image: outerwearCoatImg,
    gallery: [outerwearCoatImg],
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Camel', hex: '#C8B9A6' },
      { name: 'Ivory', hex: '#FAF9F6' },
    ],
    badge: null,
    trending: false,
    bestseller: false,
    description:
      'Relaxed brushed cashmere-wool knit hoodie featuring seamless raglan sleeves and a soft structured hood.',
    details: ['70% cashmere, 30% extra-fine merino', 'Hand wash cold'],
    reviews: [],
  },
  {
    id: 'w-acc-01',
    sku: 'SV-AW26-15',
    name: 'Sculpted Calfskin Atelier Belt',
    gender: 'women',
    category: 'Accessories',
    price: 24500,
    originalPrice: null,
    rating: 4.9,
    reviewsCount: 34,
    image: womenBlazerImg,
    gallery: [womenBlazerImg],
    sizes: ['S', 'M', 'L'],
    colors: [{ name: 'Obsidian', hex: '#141414' }],
    badge: null,
    trending: false,
    bestseller: false,
    description:
      'Full-grain vegetable-tanned Italian calfskin waist belt finished with a brushed palladium architectural buckle.',
    details: ['100% Italian calfskin leather', 'Solid brass palladium-plated buckle'],
    reviews: [],
  },
  {
    id: 'm-tee-01',
    sku: 'SV-AW26-16',
    name: 'Supima Crewneck Tee',
    gender: 'men',
    category: 'T-Shirts',
    price: 18200,
    originalPrice: null,
    rating: 4.6,
    reviewsCount: 38,
    image: knitwearMenswearImg,
    gallery: [knitwearMenswearImg],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Ivory', hex: '#FAF9F6' },
      { name: 'Black', hex: '#141414' },
    ],
    badge: null,
    trending: false,
    bestseller: false,
    description:
      '260 gsm interlock-knit Supima cotton t-shirt with dense ribbed collar that holds its shape wash after wash.',
    details: ['100% extra-long-staple Supima cotton', '260 gsm heavyweight jersey'],
    reviews: [],
  },
  {
    id: 'm-trs-01',
    sku: 'SV-AW26-17',
    name: 'Pleated Virgin Wool Trousers',
    gender: 'men',
    category: 'Trousers',
    price: 54500,
    originalPrice: 64500,
    rating: 4.9,
    reviewsCount: 42,
    image: menTailoredJacketImg,
    gallery: [menTailoredJacketImg, knitwearMenswearImg],
    sizes: ['30', '32', '34', '36'],
    colors: [
      { name: 'Charcoal', hex: '#313030' },
      { name: 'Sand', hex: '#D8C3B2' },
    ],
    badge: '-15%',
    trending: false,
    bestseller: true,
    description:
      'Single-pleated tailored wool trousers with relaxed thigh volume and a clean tapered hem.',
    details: ['100% Italian virgin wool', 'Horn button waist tab and cupro half-lining'],
    reviews: [],
  },
  {
    id: 'm-jns-01',
    sku: 'SV-AW26-18',
    name: 'Selvedge Straight Raw Denim',
    gender: 'men',
    category: 'Jeans',
    price: 49000,
    originalPrice: null,
    rating: 4.7,
    reviewsCount: 25,
    image: menTailoredJacketImg,
    gallery: [menTailoredJacketImg],
    sizes: ['30', '32', '34', '36'],
    colors: [{ name: 'Obsidian', hex: '#141414' }],
    badge: null,
    trending: false,
    bestseller: false,
    description:
      'Straight-leg 14 oz rope-dyed Japanese raw selvedge denim tailored for a clean drape without distressing.',
    details: ['100% Japanese cotton selvedge denim', 'Hidden back pocket rivets'],
    reviews: [],
  },
  {
    id: 'm-acc-01',
    sku: 'SV-AW26-19',
    name: 'Brushed Cashmere Scarf',
    gender: 'men',
    category: 'Accessories',
    price: 32200,
    originalPrice: null,
    rating: 4.9,
    reviewsCount: 28,
    image: knitwearMenswearImg,
    gallery: [knitwearMenswearImg],
    sizes: ['One Size'],
    colors: [
      { name: 'Camel', hex: '#C8B9A6' },
      { name: 'Charcoal', hex: '#313030' },
    ],
    badge: null,
    trending: false,
    bestseller: false,
    description:
      'Generously proportioned Grade-A Inner Mongolian cashmere scarf brushed with natural teasels for a soft halo.',
    details: ['100% Grade-A cashmere (200 cm × 45 cm)', 'Hand-twisted fringe ends'],
    reviews: [],
  },
];

export const HOMEPAGE_ARRIVAL_IDS = ['w-coat-01', 'm-jkt-01', 'w-drs-01', 'm-sht-01', 'w-blz-01', 'm-hd-01', 'w-skt-01', 'm-trd-01'];

export function formatPKR(n: number): string {
  return 'PKR ' + Number(n).toLocaleString('en-PK');
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
