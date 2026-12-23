import type { Artisan, Product, BulkInquiry, AIActivityMetric, LanguageOption } from '../types';

export const LANGUAGES: LanguageOption[] = [
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', script: 'ગુજરાતી ભાષા પસંદ કરો' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', script: 'अपनी भाषा चुनें' },
  { code: 'en', name: 'English', nativeName: 'English', script: 'Select your language' }
];

export const MOCK_ARTISANS: Artisan[] = [
  {
    id: 'artisan-1',
    name: 'Meena Ben Vankar',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
    location: 'Bhuj, Kutch',
    state: 'Gujarat',
    craftType: 'Handloom & Patola Weaving',
    experienceYears: 18,
    story: 'Carrying forward 4 generations of traditional Kutch handloom weaving. Specialized in organic cotton and natural plant dyeing.',
    rating: 4.9,
    reviewCount: 38,
    phone: '+91 98250 12345',
    languages: ['gu', 'hi', 'en'],
    isVerified: true,
    publishedCount: 6,
    totalSales: '₹1,85,000'
  },
  {
    id: 'artisan-2',
    name: 'Ramesh Prajapati',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
    location: 'Jaipur',
    state: 'Rajasthan',
    craftType: 'Terracotta Pottery & Blue Pottery',
    experienceYears: 22,
    story: 'Master potter crafting handmade terracotta water cooling pots and traditional royal Jaipur blue pottery ceramic tablewares.',
    rating: 4.8,
    reviewCount: 52,
    phone: '+91 98290 54321',
    languages: ['hi', 'en'],
    isVerified: true,
    publishedCount: 8,
    totalSales: '₹2,40,000'
  },
  {
    id: 'artisan-3',
    name: 'Sunita Devi',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
    location: 'Madhubani',
    state: 'Bihar',
    craftType: 'Mithila / Madhubani Painting',
    experienceYears: 15,
    story: 'Indigenous Mithila artist painting vibrant natural pigment folk stories on handmade recycled cotton paper and silk fabrics.',
    rating: 5.0,
    reviewCount: 29,
    phone: '+91 94310 98765',
    languages: ['hi', 'en'],
    isVerified: true,
    publishedCount: 5,
    totalSales: '₹1,20,000'
  }
];

export const MOCK_PRODUCTS: Product[] = [];

export const MOCK_INQUIRIES: BulkInquiry[] = [
  {
    id: 'inq-101',
    productId: 'prod-2',
    productTitle: 'Hand-painted Blue Pottery Floral Dinner Plate Set',
    productImage: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&q=80&w=800',
    buyerName: 'Anita Sharma',
    buyerCompany: 'Heritage Craft Boutique',
    buyerPhone: '+91 98200 11223',
    buyerEmail: 'anita@heritagecrafts.in',
    artisanId: 'artisan-2',
    artisanName: 'Ramesh Prajapati',
    quantity: 25,
    targetPrice: 1600,
    message: 'We loved the floral design and Persian blue motif. We want to place a bulk order of 25 sets for our upcoming exhibition.',
    deliveryLocation: 'Mumbai, Maharashtra',
    status: 'NEW',
    createdAt: '2026-09-01T15:00:00.000Z'
  }
];

export const MOCK_AI_METRICS: AIActivityMetric[] = [
  {
    id: 'metric-1',
    type: 'SPEECH_CATALOGUE',
    artisanName: 'Meena Ben Vankar',
    status: 'SUCCESS',
    durationMs: 1420,
    timestamp: '10m ago'
  },
  {
    id: 'metric-2',
    type: 'IMAGE_ENHANCE',
    artisanName: 'Ramesh Prajapati',
    status: 'SUCCESS',
    durationMs: 2150,
    timestamp: '25m ago'
  },
  {
    id: 'metric-3',
    type: 'PRICING_ENGINE',
    artisanName: 'Sunita Devi',
    status: 'SUCCESS',
    durationMs: 890,
    timestamp: '1h ago'
  }
];
