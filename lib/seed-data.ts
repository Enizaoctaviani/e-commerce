import {
  STITCH_IMG_BELT,
  STITCH_IMG_WALLET,
  STITCH_IMG_WATCH,
} from './client-constants';
import { Category, Product, SalesDayPoint } from './types';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'enizaoktaviani@gmail.com';

const LOCAL_IMG_SUNGLASSES = '/images/product_sunglasses_acetate_1797747473508.jpg';
const LOCAL_IMG_SLING_BAG = '/images/product_sling_bag_canvas_1797747472745.jpg';
const LOCAL_IMG_CARD_HOLDER = '/images/product_card_holder_leather_1797747474085.jpg';

export const SEED_CATEGORIES: (Category & { createdAt: string })[] = [
  {
    id: 'cat-jam-kacamata',
    name: 'Jam & Kacamata',
    slug: 'jam-kacamata',
    description: 'Penunjuk waktu analog dan kacamata berbingkai asetat pilihan.',
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'cat-dompet-kulit',
    name: 'Dompet & Kulit',
    slug: 'dompet-kulit',
    description: 'Koleksi dompet, card holder, dan ikat pinggang kulit nabati.',
    createdAt: '2026-12-02T08:00:00.000Z',
  },
  {
    id: 'cat-tas-aksesori',
    name: 'Tas & Aksesori',
    slug: 'tas-aksesori',
    description: 'Tas selempang kanvas waxed dan perlengkapan harian terstruktur.',
    createdAt: '2026-12-03T08:00:00.000Z',
  },
];

export const SEED_PRODUCTS: (Product & { categoryName: string; categorySlug: string })[] = [
  {
    id: 'prod-watch-40',
    categoryId: 'cat-jam-kacamata',
    categoryName: 'Jam & Kacamata',
    categorySlug: 'jam-kacamata',
    name: 'Jam Tangan Analog Kulit 40mm',
    slug: 'jam-tangan-analog-kulit-40mm',
    sku: 'SE-AKS-040',
    description:
      'Jam tangan analog berdiameter 40 mm dengan dial hijau hutan yang kontras, mesin kuarsa presisi asal Jepang, kaca mineral anti-gores, dan tali kulit sapi asli yang nyaman dipakai sepanjang hari.',
    price: 540000,
    stock: 14,
    imageUrl: STITCH_IMG_WATCH,
    gallery: [STITCH_IMG_WATCH, STITCH_IMG_WALLET, STITCH_IMG_BELT],
    specs: [
      { label: 'Material & Tali', value: 'Baja 316L + Kulit Asli' },
      { label: 'Diameter & Ketahanan Air', value: '40 mm (5 ATM)' },
    ],
    isActive: true,
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'prod-wallet-bifold',
    categoryId: 'cat-dompet-kulit',
    categoryName: 'Dompet & Kulit',
    categorySlug: 'dompet-kulit',
    name: 'Dompet Kulit Bifold Nabati',
    slug: 'dompet-kulit-bifold-nabati',
    sku: 'SE-KLT-012',
    description:
      'Dompet lipat dua dari kulit sapi samak nabati dengan jahitan tangan rapi, 6 slot kartu presisi, dan 2 kompartemen uang kertas yang makin berkarakter seiring waktu.',
    price: 265000,
    stock: 22,
    imageUrl: STITCH_IMG_WALLET,
    gallery: [STITCH_IMG_WALLET, LOCAL_IMG_CARD_HOLDER, STITCH_IMG_BELT],
    specs: [
      { label: 'Material', value: 'Kulit Nabati Full-Grain' },
      { label: 'Dimensi Lipat', value: '11 × 9 cm (6 Slot)' },
    ],
    isActive: true,
    createdAt: '2026-12-02T08:00:00.000Z',
  },
  {
    id: 'prod-belt-fullgrain',
    categoryId: 'cat-dompet-kulit',
    categoryName: 'Dompet & Kulit',
    categorySlug: 'dompet-kulit',
    name: 'Ikat Pinggang Kulit Full-Grain',
    slug: 'ikat-pinggang-kulit-full-grain',
    sku: 'SE-KLT-028',
    description:
      'Ikat pinggang harian dari kulit sapi satu lapis tebal 3,8 mm dengan gesper kuningan matte tahan karat untuk tampilan rapi kasual maupun formal.',
    price: 295000,
    stock: 18,
    imageUrl: STITCH_IMG_BELT,
    gallery: [STITCH_IMG_BELT, STITCH_IMG_WALLET, STITCH_IMG_WATCH],
    specs: [
      { label: 'Lebar & Tebal', value: '3,5 cm / 3,8 mm' },
      { label: 'Gesper', value: 'Kuningan Solid Matte' },
    ],
    isActive: true,
    createdAt: '2026-12-03T08:00:00.000Z',
  },
  {
    id: 'prod-sunglasses-acetate',
    categoryId: 'cat-jam-kacamata',
    categoryName: 'Jam & Kacamata',
    categorySlug: 'jam-kacamata',
    name: 'Kacamata Hitam Asetat Klasik',
    slug: 'kacamata-hitam-asetat-klasik',
    sku: 'SE-AKS-051',
    description:
      'Bingkai asetat motif tortoise yang dipahat halus dengan engsel lima pin kokoh dan lensa terpolarisasi UV400 untuk kenyamanan penglihatan di luar ruangan.',
    price: 385000,
    stock: 9,
    imageUrl: LOCAL_IMG_SUNGLASSES,
    gallery: [LOCAL_IMG_SUNGLASSES, STITCH_IMG_WATCH, STITCH_IMG_WALLET],
    specs: [
      { label: 'Material Bingkai', value: 'Asetat Tortoise' },
      { label: 'Proteksi Lensa', value: 'Polarized UV400' },
    ],
    isActive: true,
    createdAt: '2026-12-04T08:00:00.000Z',
  },
  {
    id: 'prod-sling-bag',
    categoryId: 'cat-tas-aksesori',
    categoryName: 'Tas & Aksesori',
    categorySlug: 'tas-aksesori',
    name: 'Tas Selempang Kanvas & Kulit',
    slug: 'tas-selempang-kanvas-kulit',
    sku: 'SE-TAS-007',
    description:
      'Tas selempang terstruktur dari kanvas waxed tahan percikan air yang dipadukan tutup kulit cognac serta pengait logam antik, ideal membawa gawai dan kebutuhan harian.',
    price: 620000,
    stock: 7,
    imageUrl: LOCAL_IMG_SLING_BAG,
    gallery: [LOCAL_IMG_SLING_BAG, STITCH_IMG_BELT, STITCH_IMG_WALLET],
    specs: [
      { label: 'Material Utama', value: 'Kanvas Waxed + Kulit' },
      { label: 'Kapasitas', value: '5 Liter (Tablet 11")' },
    ],
    isActive: true,
    createdAt: '2026-12-05T08:00:00.000Z',
  },
  {
    id: 'prod-card-holder',
    categoryId: 'cat-dompet-kulit',
    categoryName: 'Dompet & Kulit',
    categorySlug: 'dompet-kulit',
    name: 'Card Holder Minimalis Burgundy',
    slug: 'card-holder-minimalis-burgundy',
    sku: 'SE-KLT-034',
    description:
      'Wadah kartu ramping kombinasi warna burgundy dan tan dengan konstruksi jahit saddle stitch untuk menyimpan hingga 5 kartu dan uang kertas terlipat.',
    price: 185000,
    stock: 31,
    imageUrl: LOCAL_IMG_CARD_HOLDER,
    gallery: [LOCAL_IMG_CARD_HOLDER, STITCH_IMG_WALLET, STITCH_IMG_BELT],
    specs: [
      { label: 'Material', value: 'Kulit Full-Grain Duo' },
      { label: 'Slot Kartu', value: '4 Slot + 1 Kantong' },
    ],
    isActive: true,
    createdAt: '2026-12-06T08:00:00.000Z',
  },
];

export const BASELINE_SALES_DAYS: SalesDayPoint[] = [
  { day: 'Sen', valueJuta: 1.8, amount: 1800000 },
  { day: 'Sel', valueJuta: 2.2, amount: 2200000 },
  { day: 'Rab', valueJuta: 1.5, amount: 1500000 },
  { day: 'Kam', valueJuta: 3.1, amount: 3100000 },
  { day: 'Jum', valueJuta: 2.7, amount: 2700000 },
  { day: 'Sab', valueJuta: 3.4, amount: 3400000 },
  { day: 'Min', valueJuta: 2.1, amount: 2100000 },
];
