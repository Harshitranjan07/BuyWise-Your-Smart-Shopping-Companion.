import type { AvailabilityStatus, NormalizedListing, ProductSpecs, RetailerSlug } from '../types/index.js';
import { buildCanonicalId, buildVariantKey } from '../utils/productMatcher.js';
import { buildStoreSearchUrl } from '../utils/urlValidator.js';

interface DemoProductSeed {
  brand: string;
  model: string;
  title: string;
  categorySlug: string;
  variant: string;
  imageUrl: string;
  specs: ProductSpecs;
  description: string;
  offers: Array<{
    retailerSlug: RetailerSlug;
    price: number;
    originalPrice: number | null;
    availability: AvailabilityStatus;
    rating: number | null;
    reviewCount: number | null;
    deliveryInfo: string | null;
    deliveryCharge: number | null;
    returnPolicy: string | null;
  }>;
}

const RETAILER_DISPLAY: Record<RetailerSlug, string> = {
  amazon: 'Amazon India',
  flipkart: 'Flipkart',
  myntra: 'Myntra',
  croma: 'Croma',
  'reliance-digital': 'Reliance Digital',
  tatacliq: 'Tata CLiQ',
};

const DEMO_SEEDS: DemoProductSeed[] = [
  // --- HOME & BEDDING ---
  {
    brand: 'Bombay Dyeing',
    model: '100% Cotton Bedsheet King',
    title: 'Bombay Dyeing 300 TC 100% Cotton King Size Bedsheet with 2 Pillow Covers - Ivory',
    categorySlug: 'home-living',
    variant: 'King Size · 300 TC · Ivory',
    imageUrl: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=700&q=80',
    specs: { size: 'King (108x108 in)', material: '100% Combed Cotton (300 TC)', color: 'Ivory' },
    description: 'Breathable 300 thread count pure cotton king-size double bedsheet with matching pillow covers.',
    offers: [
      { retailerSlug: 'amazon', price: 1499, originalPrice: 2799, availability: 'in_stock', rating: 4.4, reviewCount: 2840, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '10-day easy return' },
      { retailerSlug: 'flipkart', price: 1549, originalPrice: 2799, availability: 'in_stock', rating: 4.3, reviewCount: 1920, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '10-day return' },
      { retailerSlug: 'myntra', price: 1599, originalPrice: 2799, availability: 'in_stock', rating: 4.5, reviewCount: 840, deliveryInfo: 'Free express shipping', deliveryCharge: 0, returnPolicy: '14-day easy returns' },
      { retailerSlug: 'tatacliq', price: 1649, originalPrice: 2799, availability: 'in_stock', rating: 4.3, reviewCount: 310, deliveryInfo: 'Free shipping', deliveryCharge: 0, returnPolicy: '15-day return' },
    ],
  },
  {
    brand: 'Wakefit',
    model: 'Hollow Fiber Sleeping Pillow Set',
    title: 'Wakefit Sleeping Pillow Set of 2 (Adjustable Loft, Microfiber) - White',
    categorySlug: 'home-living',
    variant: 'Set of 2 · Standard · White',
    imageUrl: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=700&q=80',
    specs: { size: '27x16 in (Set of 2)', material: 'Hollow Siliconized Microfiber', color: 'White' },
    description: 'Set of 2 plush breathable sleeping pillows with zippered loft adjustment.',
    offers: [
      { retailerSlug: 'amazon', price: 799, originalPrice: 1299, availability: 'in_stock', rating: 4.4, reviewCount: 11400, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '10-day return' },
      { retailerSlug: 'flipkart', price: 829, originalPrice: 1299, availability: 'in_stock', rating: 4.3, reviewCount: 6420, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '10-day return' },
      { retailerSlug: 'tatacliq', price: 899, originalPrice: 1299, availability: 'in_stock', rating: 4.3, reviewCount: 280, deliveryInfo: 'Standard shipping', deliveryCharge: 0, returnPolicy: '15-day return' },
    ],
  },
  {
    brand: 'Story@Home',
    model: 'Blackout Door Curtains Set',
    title: 'Story@Home 7 Feet Room Darkening Blackout Curtains (Set of 2) - Beige',
    categorySlug: 'home-living',
    variant: '7 Feet · Set of 2 · Beige',
    imageUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=700&q=80',
    specs: { size: '7 Feet (Door)', material: 'Triple-Weave Polyester', color: 'Beige' },
    description: 'Thermal-insulated blackout curtains blocking 85%+ sunlight and street glare.',
    offers: [
      { retailerSlug: 'amazon', price: 1199, originalPrice: 2499, availability: 'in_stock', rating: 4.3, reviewCount: 4100, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '10-day return' },
      { retailerSlug: 'flipkart', price: 1249, originalPrice: 2499, availability: 'in_stock', rating: 4.2, reviewCount: 2150, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '10-day return' },
      { retailerSlug: 'myntra', price: 1299, originalPrice: 2499, availability: 'in_stock', rating: 4.4, reviewCount: 620, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '14-day return' },
    ],
  },
  {
    brand: 'Philips',
    model: 'Air Desk Lamp LED',
    title: 'Philips Air 5W Rechargeable Study & Desk Lamp (3-Step Dimming) - White',
    categorySlug: 'home-living',
    variant: '5W LED · White',
    imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=700&q=80',
    specs: { color: 'White', battery: 'Up to 6 hrs backup', connectivity: 'USB-C' },
    description: 'Eye-comfort flicker-free LED study lamp with flexible gooseneck and touch dimmer.',
    offers: [
      { retailerSlug: 'amazon', price: 1399, originalPrice: 1995, availability: 'in_stock', rating: 4.4, reviewCount: 1890, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '7-day replacement' },
      { retailerSlug: 'flipkart', price: 1449, originalPrice: 1995, availability: 'in_stock', rating: 4.4, reviewCount: 920, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '7-day replacement' },
    ],
  },

  // --- KITCHEN & DINING ---
  {
    brand: 'Morphy Richards',
    model: 'Europa Drip Coffee Maker',
    title: 'Morphy Richards Europa 600W 6-Cup Drip Coffee Maker - Black/Silver',
    categorySlug: 'kitchen',
    variant: '6-Cup · 600W · Black',
    imageUrl: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=700&q=80',
    specs: { size: '6 Cups (600ml)', color: 'Black/Silver' },
    description: 'Compact drip coffee maker with warming plate, anti-drip function, and removable filter.',
    offers: [
      { retailerSlug: 'amazon', price: 2499, originalPrice: 3695, availability: 'in_stock', rating: 4.3, reviewCount: 3420, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '7-day replacement' },
      { retailerSlug: 'flipkart', price: 2599, originalPrice: 3695, availability: 'in_stock', rating: 4.2, reviewCount: 1640, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '7-day replacement' },
      { retailerSlug: 'croma', price: 2799, originalPrice: 3695, availability: 'in_stock', rating: 4.3, reviewCount: 210, deliveryInfo: 'Store pickup', deliveryCharge: 0, returnPolicy: '2-year brand warranty' },
    ],
  },
  {
    brand: 'Prestige',
    model: 'Omega Deluxe Granite Cookware Set',
    title: 'Prestige Omega Deluxe Granite 5-Piece Non-Stick Cookware Set (Induction Base)',
    categorySlug: 'kitchen',
    variant: '5-Piece Set · Granite',
    imageUrl: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=700&q=80',
    specs: { size: '5-Piece', material: '5-Layer Non-Stick Granite', color: 'Black' },
    description: 'PFOA-free 5-piece kitchen cookware set with omni tawa, fry pan, kadai, and glass lid.',
    offers: [
      { retailerSlug: 'flipkart', price: 2699, originalPrice: 4495, availability: 'in_stock', rating: 4.4, reviewCount: 5400, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '7-day replacement' },
      { retailerSlug: 'amazon', price: 2749, originalPrice: 4495, availability: 'in_stock', rating: 4.4, reviewCount: 7820, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '10-day return' },
      { retailerSlug: 'tatacliq', price: 2899, originalPrice: 4495, availability: 'in_stock', rating: 4.3, reviewCount: 390, deliveryInfo: 'Free shipping', deliveryCharge: 0, returnPolicy: '15-day return' },
    ],
  },
  {
    brand: 'Philips',
    model: 'HL7756 750W Mixer Grinder',
    title: 'Philips HL7756/00 750W Turbo Motor Mixer Grinder with 3 Stainless Steel Jars',
    categorySlug: 'kitchen',
    variant: '750W · 3 Jars · Black',
    imageUrl: 'https://images.unsplash.com/photo-1570222094114-d054a817e56b?auto=format&fit=crop&w=700&q=80',
    specs: { size: '3 Jars (1.5L/1L/0.3L)', color: 'Black' },
    description: 'Heavy-duty 750W copper turbo motor mixer grinder built for tough Indian grinding.',
    offers: [
      { retailerSlug: 'amazon', price: 3599, originalPrice: 5295, availability: 'in_stock', rating: 4.4, reviewCount: 19200, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '10-day replacement' },
      { retailerSlug: 'flipkart', price: 3699, originalPrice: 5295, availability: 'in_stock', rating: 4.4, reviewCount: 12400, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '7-day replacement' },
      { retailerSlug: 'croma', price: 3890, originalPrice: 5295, availability: 'in_stock', rating: 4.5, reviewCount: 640, deliveryInfo: 'Store pickup available', deliveryCharge: 0, returnPolicy: '2-year warranty' },
    ],
  },
  {
    brand: 'Milton',
    model: 'Thermosteel Flip Lid Bottle 1000ml',
    title: 'Milton Thermosteel Flip Lid Hot & Cold Insulated Flask Bottle (1000ml) - Silver',
    categorySlug: 'kitchen',
    variant: '1000ml · Silver',
    imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=700&q=80',
    specs: { size: '1000ml', material: '18/8 Stainless Steel', color: 'Silver' },
    description: 'Double-walled vacuum insulated flask keeping beverages hot or cold up to 24 hours.',
    offers: [
      { retailerSlug: 'amazon', price: 899, originalPrice: 1185, availability: 'in_stock', rating: 4.5, reviewCount: 34200, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '10-day return' },
      { retailerSlug: 'flipkart', price: 929, originalPrice: 1185, availability: 'in_stock', rating: 4.5, reviewCount: 21500, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '7-day return' },
    ],
  },

  // --- FURNITURE ---
  {
    brand: 'Green Soul',
    model: 'Zodiac Pro Ergonomic Office Chair',
    title: 'Green Soul Zodiac Pro High-Back Mesh Ergonomic Office Chair - Black',
    categorySlug: 'furniture',
    variant: 'High-Back Mesh · Black',
    imageUrl: 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=700&q=80',
    specs: { material: 'Breathable Korean Mesh', color: 'Black' },
    description: 'Ergonomic WFH office chair with 2D adjustable armrests, lumbar support, and synchro-tilt lock.',
    offers: [
      { retailerSlug: 'amazon', price: 8990, originalPrice: 19990, availability: 'in_stock', rating: 4.4, reviewCount: 6200, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '10-day replacement + 3-yr warranty' },
      { retailerSlug: 'flipkart', price: 9299, originalPrice: 19990, availability: 'in_stock', rating: 4.3, reviewCount: 3100, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '10-day replacement' },
    ],
  },

  // --- BEAUTY & PERSONAL CARE ---
  {
    brand: 'Davidoff',
    model: 'Cool Water Eau de Toilette 125ml',
    title: 'Davidoff Cool Water Eau de Toilette Men Perfume (125ml)',
    categorySlug: 'beauty',
    variant: '125ml · EDT',
    imageUrl: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=700&q=80',
    specs: { size: '125ml' },
    description: 'Iconic fresh aquatic fragrance with notes of peppermint, lavender, and sandalwood.',
    offers: [
      { retailerSlug: 'myntra', price: 3650, originalPrice: 5400, availability: 'in_stock', rating: 4.6, reviewCount: 4210, deliveryInfo: 'Free express delivery', deliveryCharge: 0, returnPolicy: 'Non-returnable personal care' },
      { retailerSlug: 'tatacliq', price: 3780, originalPrice: 5400, availability: 'in_stock', rating: 4.6, reviewCount: 1120, deliveryInfo: 'Free shipping', deliveryCharge: 0, returnPolicy: '100% authentic guarantee' },
      { retailerSlug: 'amazon', price: 3890, originalPrice: 5400, availability: 'in_stock', rating: 4.4, reviewCount: 2890, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: 'Non-returnable' },
    ],
  },
  {
    brand: 'Minimalist',
    model: '10% Vitamin C Face Serum 30ml',
    title: 'Minimalist 10% Vitamin C + AG Face Serum for Glowing Skin (30ml)',
    categorySlug: 'beauty',
    variant: '30ml · Serum',
    imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=700&q=80',
    specs: { size: '30ml' },
    description: 'Stable Ethyl Ascorbic Acid brightening serum formulated for daily morning skincare.',
    offers: [
      { retailerSlug: 'amazon', price: 664, originalPrice: 699, availability: 'in_stock', rating: 4.4, reviewCount: 18400, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: 'Non-returnable' },
      { retailerSlug: 'flipkart', price: 679, originalPrice: 699, availability: 'in_stock', rating: 4.4, reviewCount: 9200, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: 'Non-returnable' },
      { retailerSlug: 'myntra', price: 699, originalPrice: 699, availability: 'in_stock', rating: 4.5, reviewCount: 5400, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: 'Authentic beauty guarantee' },
    ],
  },

  // --- FITNESS & NUTRITION ---
  {
    brand: 'Optimum Nutrition',
    model: 'Gold Standard 100% Whey Protein 2lb',
    title: 'Optimum Nutrition (ON) Gold Standard 100% Whey Protein (907g / 2 lbs) - Double Rich Chocolate',
    categorySlug: 'fitness',
    variant: '907g (2 lbs) · Double Rich Chocolate',
    imageUrl: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&w=700&q=80',
    specs: { size: '907g (2 lbs)' },
    description: '24g protein and 5.5g BCAAs per serving with Whey Protein Isolate as primary source.',
    offers: [
      { retailerSlug: 'amazon', price: 2949, originalPrice: 3899, availability: 'in_stock', rating: 4.5, reviewCount: 41200, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: 'Non-returnable nutrition' },
      { retailerSlug: 'flipkart', price: 3099, originalPrice: 3899, availability: 'in_stock', rating: 4.4, reviewCount: 14200, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: 'Verify hologram seal' },
    ],
  },
  {
    brand: 'Boldfit',
    model: '6mm Anti-Slip TPE Yoga Mat',
    title: 'Boldfit 6mm Eco-Friendly Anti-Slip TPE Yoga Mat with Carry Strap - Navy',
    categorySlug: 'fitness',
    variant: '6mm · Navy',
    imageUrl: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=700&q=80',
    specs: { size: '183x61 cm (6mm)', material: 'TPE Foam', color: 'Navy' },
    description: 'Dual-textured non-slip TPE exercise and yoga mat with alignment lines and strap.',
    offers: [
      { retailerSlug: 'amazon', price: 699, originalPrice: 1499, availability: 'in_stock', rating: 4.4, reviewCount: 14900, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '10-day return' },
      { retailerSlug: 'flipkart', price: 749, originalPrice: 1499, availability: 'in_stock', rating: 4.3, reviewCount: 7300, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '10-day return' },
    ],
  },

  // --- FASHION & ACCESSORIES ---
  {
    brand: "Levi's",
    model: '511 Slim Fit Jeans',
    title: "Levi's Men 511 Slim Fit Stretch Jeans - Indigo (Size 32)",
    categorySlug: 'fashion',
    variant: 'Size 32 · Indigo',
    imageUrl: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=700&q=80',
    specs: { size: '32', color: 'Indigo', material: '98% Cotton, 2% Elastane' },
    description: "Classic Levi's 511 slim-fit jeans crafted with stretch cotton denim in dark indigo.",
    offers: [
      { retailerSlug: 'myntra', price: 1899, originalPrice: 3799, availability: 'in_stock', rating: 4.4, reviewCount: 3120, deliveryInfo: 'Free express delivery', deliveryCharge: 0, returnPolicy: '14-day easy returns & exchange' },
      { retailerSlug: 'tatacliq', price: 2089, originalPrice: 3799, availability: 'in_stock', rating: 4.3, reviewCount: 410, deliveryInfo: 'Free shipping over ₹999', deliveryCharge: 0, returnPolicy: '15-day return policy' },
      { retailerSlug: 'amazon', price: 2149, originalPrice: 3799, availability: 'in_stock', rating: 4.3, reviewCount: 1580, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '10-day return & exchange' },
    ],
  },
  {
    brand: 'Uniqlo / H&M',
    model: 'Supima Cotton Crewneck T-Shirt',
    title: 'Classic 100% Supima Cotton Crewneck T-Shirt - Pure White (Size M)',
    categorySlug: 'fashion',
    variant: 'Size M · White',
    imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=80',
    specs: { size: 'M', color: 'White', material: '100% Supima Cotton' },
    description: 'Soft heavyweight 220gsm combed cotton crewneck t-shirt with reinforced collar.',
    offers: [
      { retailerSlug: 'myntra', price: 799, originalPrice: 1299, availability: 'in_stock', rating: 4.5, reviewCount: 2450, deliveryInfo: 'Free express delivery', deliveryCharge: 0, returnPolicy: '14-day return' },
      { retailerSlug: 'tatacliq', price: 849, originalPrice: 1299, availability: 'in_stock', rating: 4.4, reviewCount: 620, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '15-day return' },
      { retailerSlug: 'amazon', price: 899, originalPrice: 1299, availability: 'in_stock', rating: 4.3, reviewCount: 1120, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '10-day return' },
    ],
  },
  {
    brand: 'Woodland',
    model: 'Classic Leather Biker Jacket',
    title: 'Classic Matte Leather Moto Jacket - Espresso Black (Size L)',
    categorySlug: 'fashion',
    variant: 'Size L · Black',
    imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=700&q=80',
    specs: { size: 'L', color: 'Black', material: 'Full-Grain Leather' },
    description: 'Tailored zip-front motorcycle jacket with quilted inner lining and utility pockets.',
    offers: [
      { retailerSlug: 'myntra', price: 6999, originalPrice: 11995, availability: 'in_stock', rating: 4.5, reviewCount: 540, deliveryInfo: 'Free express delivery', deliveryCharge: 0, returnPolicy: '14-day easy returns' },
      { retailerSlug: 'tatacliq', price: 7499, originalPrice: 11995, availability: 'in_stock', rating: 4.4, reviewCount: 190, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '15-day return' },
    ],
  },
  {
    brand: 'Ray-Ban',
    model: 'Wayfarer Classic Sunglasses',
    title: 'Ray-Ban Original Wayfarer Classic UV Protected Sunglasses - Black',
    categorySlug: 'fashion',
    variant: '50mm · G-15 Green Lens · Black',
    imageUrl: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=700&q=80',
    specs: { size: '50mm', color: 'Black' },
    description: 'Iconic acetate Wayfarer frame with 100% UVA/UVB protection crystal green lenses.',
    offers: [
      { retailerSlug: 'tatacliq', price: 7490, originalPrice: 9590, availability: 'in_stock', rating: 4.7, reviewCount: 410, deliveryInfo: 'Free insured shipping', deliveryCharge: 0, returnPolicy: '15-day return' },
      { retailerSlug: 'myntra', price: 7790, originalPrice: 9590, availability: 'in_stock', rating: 4.6, reviewCount: 890, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '14-day return' },
      { retailerSlug: 'amazon', price: 7990, originalPrice: 9590, availability: 'in_stock', rating: 4.5, reviewCount: 1120, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '10-day return' },
    ],
  },
  {
    brand: 'Nike',
    model: 'Air Zoom Pegasus 41',
    title: 'Nike Air Zoom Pegasus 41 Road Running Shoes - Black/White (UK 9)',
    categorySlug: 'footwear',
    variant: 'UK 9 · Black/White',
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80',
    specs: { size: 'UK 9', color: 'Black/White' },
    description: 'Responsive Nike ReactX foam cushioning paired with dual Air Zoom units for daily road running.',
    offers: [
      { retailerSlug: 'myntra', price: 9495, originalPrice: 11895, availability: 'in_stock', rating: 4.6, reviewCount: 890, deliveryInfo: 'Free express delivery', deliveryCharge: 0, returnPolicy: '14-day easy returns' },
      { retailerSlug: 'tatacliq', price: 9995, originalPrice: 11895, availability: 'in_stock', rating: 4.5, reviewCount: 210, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '15-day return' },
      { retailerSlug: 'flipkart', price: 10299, originalPrice: 11895, availability: 'in_stock', rating: 4.5, reviewCount: 340, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '10-day return policy' },
    ],
  },
  {
    brand: 'Mokobara',
    model: 'Transit Laptop Backpack 30L',
    title: 'Mokobara Transit 30L Water-Resistant 16-inch Laptop Backpack - Midnight',
    categorySlug: 'accessories',
    variant: '30L · 16-inch Laptop · Midnight',
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=80',
    specs: { size: '30L', color: 'Midnight', material: 'Water-Resistant Nylon + Vegan Leather' },
    description: '180-degree flat-opening travel & work backpack with padded 16-inch laptop sleeve and luggage strap.',
    offers: [
      { retailerSlug: 'amazon', price: 4499, originalPrice: 6999, availability: 'in_stock', rating: 4.6, reviewCount: 3420, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '10-day return' },
      { retailerSlug: 'myntra', price: 4699, originalPrice: 6999, availability: 'in_stock', rating: 4.6, reviewCount: 1410, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '14-day return' },
      { retailerSlug: 'flipkart', price: 4799, originalPrice: 6999, availability: 'in_stock', rating: 4.5, reviewCount: 890, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '10-day return' },
    ],
  },
  {
    brand: 'James Clear',
    model: 'Atomic Habits Paperback',
    title: 'Atomic Habits by James Clear (International Paperback Edition)',
    categorySlug: 'books',
    variant: 'Paperback · English',
    imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=700&q=80',
    specs: { material: 'Paperback (320 pages)' },
    description: 'Proven framework for building good habits and breaking bad ones through tiny 1% daily improvements.',
    offers: [
      { retailerSlug: 'amazon', price: 449, originalPrice: 799, availability: 'in_stock', rating: 4.8, reviewCount: 94200, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '10-day replacement' },
      { retailerSlug: 'flipkart', price: 465, originalPrice: 799, availability: 'in_stock', rating: 4.7, reviewCount: 41200, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '7-day replacement' },
    ],
  },

  // --- ELECTRONICS (SMARTPHONES, LAPTOPS, AUDIO, TABLETS, WATCHES, CAMERAS, TVS, APPLIANCES) ---
  {
    brand: 'Apple',
    model: 'iPhone 17',
    title: 'Apple iPhone 17 (128GB) - Black',
    categorySlug: 'smartphones',
    variant: '128GB · Black',
    imageUrl: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=700&q=80',
    specs: { storage: '128GB', ram: '8GB', color: 'Black', display: '6.3-inch Super Retina XDR 120Hz', processor: 'A19' },
    description: 'Apple iPhone 17 128GB variant with 120Hz ProMotion OLED display, A19 chip, and dual 48MP Fusion camera system.',
    offers: [
      { retailerSlug: 'flipkart', price: 77900, originalPrice: 79900, availability: 'in_stock', rating: 4.7, reviewCount: 1420, deliveryInfo: 'Standard 1-2 day delivery', deliveryCharge: 0, returnPolicy: '7-day service center replacement' },
      { retailerSlug: 'amazon', price: 78900, originalPrice: 79900, availability: 'in_stock', rating: 4.6, reviewCount: 980, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '7-day service center replacement' },
      { retailerSlug: 'croma', price: 79900, originalPrice: 79900, availability: 'in_stock', rating: 4.5, reviewCount: 210, deliveryInfo: 'Store pickup / delivery', deliveryCharge: 0, returnPolicy: '7-day replacement' },
      { retailerSlug: 'reliance-digital', price: 79400, originalPrice: 79900, availability: 'limited', rating: 4.5, reviewCount: 145, deliveryInfo: 'Standard 2-day delivery', deliveryCharge: 0, returnPolicy: 'Brand warranty' },
    ],
  },
  {
    brand: 'Apple',
    model: 'iPhone 17',
    title: 'Apple iPhone 17 (256GB) - Black',
    categorySlug: 'smartphones',
    variant: '256GB · Black',
    imageUrl: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=700&q=80',
    specs: { storage: '256GB', ram: '8GB', color: 'Black', display: '6.3-inch Super Retina XDR 120Hz', processor: 'A19' },
    description: 'Apple iPhone 17 256GB storage variant with A19 chip and 120Hz OLED display.',
    offers: [
      { retailerSlug: 'amazon', price: 87490, originalPrice: 89900, availability: 'in_stock', rating: 4.7, reviewCount: 640, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '7-day service center replacement' },
      { retailerSlug: 'flipkart', price: 88900, originalPrice: 89900, availability: 'in_stock', rating: 4.6, reviewCount: 530, deliveryInfo: 'Free delivery in 2 days', deliveryCharge: 0, returnPolicy: '7-day service center replacement' },
      { retailerSlug: 'croma', price: 89900, originalPrice: 89900, availability: 'in_stock', rating: 4.6, reviewCount: 112, deliveryInfo: 'Store pickup available', deliveryCharge: 0, returnPolicy: '7-day replacement' },
    ],
  },
  {
    brand: 'Samsung',
    model: 'Galaxy S25',
    title: 'Samsung Galaxy S25 5G (12GB RAM, 256GB) - Icy Blue',
    categorySlug: 'smartphones',
    variant: '12GB RAM · 256GB · Icy Blue',
    imageUrl: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=700&q=80',
    specs: { ram: '12GB', storage: '256GB', color: 'Icy Blue', display: '6.2-inch Dynamic AMOLED 2X', processor: 'Snapdragon 8 Elite' },
    description: 'Compact flagship Samsung Galaxy S25 with Snapdragon 8 Elite, 12GB RAM, 256GB storage, and Galaxy AI.',
    offers: [
      { retailerSlug: 'croma', price: 73999, originalPrice: 80999, availability: 'in_stock', rating: 4.6, reviewCount: 380, deliveryInfo: 'Free next-day delivery', deliveryCharge: 0, returnPolicy: '7-day brand replacement' },
      { retailerSlug: 'amazon', price: 74999, originalPrice: 80999, availability: 'in_stock', rating: 4.5, reviewCount: 1120, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '7-day service center replacement' },
      { retailerSlug: 'flipkart', price: 75499, originalPrice: 80999, availability: 'in_stock', rating: 4.5, reviewCount: 890, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '7-day service center replacement' },
      { retailerSlug: 'reliance-digital', price: 76999, originalPrice: 80999, availability: 'in_stock', rating: 4.4, reviewCount: 190, deliveryInfo: 'Free delivery in 2-3 days', deliveryCharge: 0, returnPolicy: '7-day replacement' },
    ],
  },
  {
    brand: 'Nothing',
    model: 'Phone 3',
    title: 'Nothing Phone (3) 5G (12GB RAM, 256GB) - Dark Grey',
    categorySlug: 'smartphones',
    variant: '12GB RAM · 256GB · Dark Grey',
    imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&q=80',
    specs: { ram: '12GB', storage: '256GB', color: 'Dark Grey', display: '6.7-inch LTPO OLED 120Hz', processor: 'Snapdragon 8s Gen 4' },
    description: 'Nothing Phone (3) with Glyph Matrix interface, 12GB RAM, 256GB storage, and clean Nothing OS.',
    offers: [
      { retailerSlug: 'flipkart', price: 44999, originalPrice: 49999, availability: 'in_stock', rating: 4.6, reviewCount: 2340, deliveryInfo: 'Free express delivery', deliveryCharge: 0, returnPolicy: '7-day service center replacement' },
      { retailerSlug: 'croma', price: 46499, originalPrice: 49999, availability: 'in_stock', rating: 4.5, reviewCount: 310, deliveryInfo: 'Free delivery / store pickup', deliveryCharge: 0, returnPolicy: '7-day replacement' },
      { retailerSlug: 'amazon', price: 47299, originalPrice: 49999, availability: 'in_stock', rating: 4.4, reviewCount: 410, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '7-day service center replacement' },
      { retailerSlug: 'reliance-digital', price: 46999, originalPrice: 49999, availability: 'limited', rating: 4.5, reviewCount: 95, deliveryInfo: '2-3 days shipping', deliveryCharge: 0, returnPolicy: 'Brand warranty' },
    ],
  },
  {
    brand: 'Nothing',
    model: 'Phone 3',
    title: 'Nothing Phone (3) 5G (8GB RAM, 128GB) - White',
    categorySlug: 'smartphones',
    variant: '8GB RAM · 128GB · White',
    imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&q=80',
    specs: { ram: '8GB', storage: '128GB', color: 'White', display: '6.7-inch LTPO OLED 120Hz', processor: 'Snapdragon 8s Gen 4' },
    description: 'Nothing Phone (3) 8GB RAM / 128GB storage base variant in White.',
    offers: [
      { retailerSlug: 'flipkart', price: 39999, originalPrice: 44999, availability: 'in_stock', rating: 4.5, reviewCount: 1850, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '7-day service center replacement' },
      { retailerSlug: 'croma', price: 41499, originalPrice: 44999, availability: 'in_stock', rating: 4.4, reviewCount: 165, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '7-day replacement' },
    ],
  },
  {
    brand: 'Apple',
    model: 'MacBook Air M4 13',
    title: 'Apple MacBook Air 13-inch M4 (16GB RAM, 256GB SSD) - Midnight',
    categorySlug: 'laptops',
    variant: '16GB RAM · 256GB SSD · Midnight',
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=700&q=80',
    specs: { ram: '16GB', storage: '256GB', size: '13-inch', color: 'Midnight', display: '13.6-inch Liquid Retina', processor: 'Apple M4' },
    description: 'Ultra-portable Apple MacBook Air 13-inch powered by M4 chip with 16GB unified memory and 256GB SSD.',
    offers: [
      { retailerSlug: 'amazon', price: 92990, originalPrice: 99900, availability: 'in_stock', rating: 4.8, reviewCount: 1240, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '7-day service center replacement' },
      { retailerSlug: 'flipkart', price: 94900, originalPrice: 99900, availability: 'in_stock', rating: 4.8, reviewCount: 730, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '7-day service center replacement' },
      { retailerSlug: 'croma', price: 95900, originalPrice: 99900, availability: 'in_stock', rating: 4.7, reviewCount: 280, deliveryInfo: 'Same-day store pickup', deliveryCharge: 0, returnPolicy: '7-day brand replacement' },
      { retailerSlug: 'reliance-digital', price: 96490, originalPrice: 99900, availability: 'in_stock', rating: 4.7, reviewCount: 155, deliveryInfo: 'Free shipping', deliveryCharge: 0, returnPolicy: 'Apple India warranty' },
    ],
  },
  {
    brand: 'Apple',
    model: 'MacBook Air M4 13',
    title: 'Apple MacBook Air 13-inch M4 (16GB RAM, 512GB SSD) - Starlight',
    categorySlug: 'laptops',
    variant: '16GB RAM · 512GB SSD · Starlight',
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=700&q=80',
    specs: { ram: '16GB', storage: '512GB', size: '13-inch', color: 'Starlight', display: '13.6-inch Liquid Retina', processor: 'Apple M4' },
    description: 'Apple MacBook Air 13-inch M4 with 16GB RAM and 512GB SSD in Starlight.',
    offers: [
      { retailerSlug: 'croma', price: 112900, originalPrice: 119900, availability: 'in_stock', rating: 4.8, reviewCount: 140, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '7-day brand replacement' },
      { retailerSlug: 'amazon', price: 114490, originalPrice: 119900, availability: 'in_stock', rating: 4.8, reviewCount: 410, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '7-day service center replacement' },
    ],
  },
  {
    brand: 'ASUS',
    model: 'ROG Zephyrus G14',
    title: 'ASUS ROG Zephyrus G14 OLED (16GB RAM, 1TB SSD, RTX 4060) - Eclipse Gray',
    categorySlug: 'laptops',
    variant: '16GB RAM · 1TB SSD · Eclipse Gray',
    imageUrl: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=700&q=80',
    specs: { ram: '16GB', storage: '1TB', size: '14-inch', color: 'Eclipse Gray', display: '14-inch 3K 120Hz OLED', processor: 'Ryzen 9 8945HS' },
    description: 'Compact creator and gaming ultrabook with 14-inch 3K 120Hz OLED panel and RTX 4060 graphics.',
    offers: [
      { retailerSlug: 'flipkart', price: 149990, originalPrice: 174990, availability: 'in_stock', rating: 4.6, reviewCount: 310, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '7-day replacement' },
      { retailerSlug: 'amazon', price: 152990, originalPrice: 174990, availability: 'in_stock', rating: 4.7, reviewCount: 425, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '7-day service center replacement' },
      { retailerSlug: 'reliance-digital', price: 156990, originalPrice: 174990, availability: 'limited', rating: 4.5, reviewCount: 72, deliveryInfo: 'Standard shipping', deliveryCharge: 0, returnPolicy: '1-year ASUS India warranty' },
    ],
  },
  {
    brand: 'Sony',
    model: 'WH-1000XM5',
    title: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones - Black',
    categorySlug: 'headphones',
    variant: 'Over-Ear · Black',
    imageUrl: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=700&q=80',
    specs: { color: 'Black', connectivity: 'Bluetooth 5.2 Multipoint', battery: 'Up to 30 hours ANC' },
    description: 'Industry-leading active noise cancelling wireless headphones with 8 microphones and 30-hour battery life.',
    offers: [
      { retailerSlug: 'amazon', price: 24990, originalPrice: 34990, availability: 'in_stock', rating: 4.6, reviewCount: 8420, deliveryInfo: 'Free same-day Prime delivery', deliveryCharge: 0, returnPolicy: '7-day replacement' },
      { retailerSlug: 'flipkart', price: 25990, originalPrice: 34990, availability: 'in_stock', rating: 4.6, reviewCount: 5110, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '7-day replacement' },
      { retailerSlug: 'croma', price: 26490, originalPrice: 34990, availability: 'in_stock', rating: 4.7, reviewCount: 640, deliveryInfo: 'Store pickup / free delivery', deliveryCharge: 0, returnPolicy: '7-day replacement' },
      { retailerSlug: 'reliance-digital', price: 26990, originalPrice: 34990, availability: 'in_stock', rating: 4.5, reviewCount: 390, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: 'Sony India warranty' },
      { retailerSlug: 'tatacliq', price: 27490, originalPrice: 34990, availability: 'in_stock', rating: 4.5, reviewCount: 225, deliveryInfo: 'Free delivery in 2-4 days', deliveryCharge: 0, returnPolicy: '7-day return' },
    ],
  },
  {
    brand: 'Apple',
    model: 'AirPods Pro 2',
    title: 'Apple AirPods Pro (2nd Gen) with MagSafe Case (USB-C) - White',
    categorySlug: 'headphones',
    variant: 'USB-C · White',
    imageUrl: 'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=700&q=80',
    specs: { color: 'White', connectivity: 'Bluetooth 5.3 + H2 Chip', battery: 'Up to 30 hours with case' },
    description: 'Apple AirPods Pro 2nd Gen with H2 chip, Adaptive Audio, and USB-C MagSafe charging case.',
    offers: [
      { retailerSlug: 'flipkart', price: 19900, originalPrice: 24900, availability: 'in_stock', rating: 4.7, reviewCount: 6200, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '7-day service center replacement' },
      { retailerSlug: 'amazon', price: 20490, originalPrice: 24900, availability: 'in_stock', rating: 4.7, reviewCount: 4900, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '7-day service center replacement' },
      { retailerSlug: 'croma', price: 21900, originalPrice: 24900, availability: 'in_stock', rating: 4.6, reviewCount: 430, deliveryInfo: 'Store pickup available', deliveryCharge: 0, returnPolicy: 'Apple India warranty' },
    ],
  },
  {
    brand: 'Apple',
    model: 'iPad Air M3 11',
    title: 'Apple iPad Air 11-inch M3 (128GB, Wi-Fi) - Space Grey',
    categorySlug: 'tablets',
    variant: '128GB · Wi-Fi · Space Grey',
    imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=700&q=80',
    specs: { storage: '128GB', size: '11-inch', connectivity: 'Wi-Fi', color: 'Space Grey', display: '11-inch Liquid Retina', processor: 'Apple M3' },
    description: 'Apple iPad Air 11-inch powered by M3 chip with landscape 12MP Center Stage camera.',
    offers: [
      { retailerSlug: 'amazon', price: 55900, originalPrice: 59900, availability: 'in_stock', rating: 4.8, reviewCount: 740, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '7-day service center replacement' },
      { retailerSlug: 'croma', price: 56900, originalPrice: 59900, availability: 'in_stock', rating: 4.7, reviewCount: 195, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '7-day replacement' },
      { retailerSlug: 'flipkart', price: 57490, originalPrice: 59900, availability: 'in_stock', rating: 4.7, reviewCount: 380, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '7-day service center replacement' },
    ],
  },
  {
    brand: 'Apple',
    model: 'Watch Series 10',
    title: 'Apple Watch Series 10 GPS 42mm Aluminium - Jet Black',
    categorySlug: 'smartwatches',
    variant: '42mm · GPS · Jet Black',
    imageUrl: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=700&q=80',
    specs: { size: '42mm', connectivity: 'GPS', color: 'Jet Black', display: 'Wide-angle OLED' },
    description: 'Thinnest Apple Watch ever with wide-angle OLED display, sleep apnea notifications, and fast charging.',
    offers: [
      { retailerSlug: 'croma', price: 42900, originalPrice: 46900, availability: 'in_stock', rating: 4.7, reviewCount: 220, deliveryInfo: 'Express pickup / free delivery', deliveryCharge: 0, returnPolicy: '7-day brand replacement' },
      { retailerSlug: 'amazon', price: 43900, originalPrice: 46900, availability: 'in_stock', rating: 4.7, reviewCount: 680, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '7-day service center replacement' },
      { retailerSlug: 'flipkart', price: 44499, originalPrice: 46900, availability: 'in_stock', rating: 4.6, reviewCount: 490, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '7-day service center replacement' },
    ],
  },
  {
    brand: 'Fossil',
    model: 'Minimalist Chronograph Watch',
    title: 'Fossil Minimalist Leather Chronograph Watch - Tan/Black',
    categorySlug: 'smartwatches',
    variant: '44mm · Analog Leather · Tan',
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80',
    specs: { size: '44mm', color: 'Tan', material: 'Genuine Leather' },
    description: 'Clean Bauhaus-inspired chronograph wristwatch with hardened mineral crystal.',
    offers: [
      { retailerSlug: 'myntra', price: 7196, originalPrice: 11995, availability: 'in_stock', rating: 4.5, reviewCount: 1620, deliveryInfo: 'Free express delivery', deliveryCharge: 0, returnPolicy: '14-day return' },
      { retailerSlug: 'tatacliq', price: 7599, originalPrice: 11995, availability: 'in_stock', rating: 4.5, reviewCount: 410, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '15-day return' },
      { retailerSlug: 'amazon', price: 7895, originalPrice: 11995, availability: 'in_stock', rating: 4.4, reviewCount: 920, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '10-day return' },
    ],
  },
  {
    brand: 'Sony',
    model: 'Alpha 7 IV',
    title: 'Sony Alpha ILCE-7M4 Full-Frame Mirrorless Camera Body - Black',
    categorySlug: 'cameras',
    variant: 'Body Only · Black',
    imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=700&q=80',
    specs: { color: 'Black', display: '33MP Full-Frame Exmor R CMOS' },
    description: '33MP Full-frame hybrid mirrorless camera with 4K 60p video and real-time Eye AF.',
    offers: [
      { retailerSlug: 'amazon', price: 198990, originalPrice: 242990, availability: 'in_stock', rating: 4.8, reviewCount: 390, deliveryInfo: 'Free insured delivery', deliveryCharge: 0, returnPolicy: '7-day replacement' },
      { retailerSlug: 'croma', price: 204990, originalPrice: 242990, availability: 'in_stock', rating: 4.8, reviewCount: 88, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '2-year Sony India warranty' },
      { retailerSlug: 'reliance-digital', price: 206990, originalPrice: 242990, availability: 'limited', rating: 4.7, reviewCount: 44, deliveryInfo: '2-3 days insured shipping', deliveryCharge: 0, returnPolicy: 'Sony India warranty' },
    ],
  },
  {
    brand: 'LG',
    model: 'C4 OLED 55',
    title: 'LG C4 55-inch 4K Ultra HD Smart OLED Evo TV (OLED55C4PSA)',
    categorySlug: 'tvs',
    variant: '55-inch · 4K OLED Evo',
    imageUrl: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=700&q=80',
    specs: { size: '55-inch', display: '4K 144Hz OLED Evo', color: 'Dark Titan' },
    description: 'LG C4 55-inch OLED Evo TV with Alpha 9 AI Processor Gen7, Dolby Vision, and 4x HDMI 2.1 ports.',
    offers: [
      { retailerSlug: 'reliance-digital', price: 118990, originalPrice: 169990, availability: 'in_stock', rating: 4.8, reviewCount: 215, deliveryInfo: 'Free delivery + installation', deliveryCharge: 0, returnPolicy: '1-year comprehensive warranty' },
      { retailerSlug: 'croma', price: 121990, originalPrice: 169990, availability: 'in_stock', rating: 4.7, reviewCount: 180, deliveryInfo: 'Free delivery + wall mount', deliveryCharge: 0, returnPolicy: '1-year LG India warranty' },
      { retailerSlug: 'amazon', price: 124990, originalPrice: 169990, availability: 'in_stock', rating: 4.7, reviewCount: 340, deliveryInfo: 'Free scheduled delivery', deliveryCharge: 0, returnPolicy: '10-day replacement' },
    ],
  },
  {
    brand: 'Dyson',
    model: 'V12 Detect Slim',
    title: 'Dyson V12 Detect Slim Absolute Cordless Vacuum Cleaner',
    categorySlug: 'home-appliances',
    variant: 'Absolute · Yellow/Nickel',
    imageUrl: 'https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=700&q=80',
    specs: { color: 'Yellow/Nickel', battery: 'Up to 60 mins runtime' },
    description: 'Lightweight cordless vacuum with Fluffy Optic illumination head and piezo particle sensor.',
    offers: [
      { retailerSlug: 'amazon', price: 46900, originalPrice: 58900, availability: 'in_stock', rating: 4.6, reviewCount: 510, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '2-year Dyson India warranty' },
      { retailerSlug: 'tatacliq', price: 47900, originalPrice: 58900, availability: 'in_stock', rating: 4.6, reviewCount: 120, deliveryInfo: 'Free shipping', deliveryCharge: 0, returnPolicy: '2-year Dyson India warranty' },
      { retailerSlug: 'croma', price: 48900, originalPrice: 58900, availability: 'in_stock', rating: 4.5, reviewCount: 90, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '2-year brand warranty' },
    ],
  },
  {
    brand: 'LG',
    model: '9Kg AI Direct Drive',
    title: 'LG 9 Kg 5 Star AI Direct Drive Front Load Washing Machine - Middle Black',
    categorySlug: 'home-appliances',
    variant: '9 Kg · Middle Black',
    imageUrl: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=700&q=80',
    specs: { size: '9 Kg', color: 'Middle Black' },
    description: '9 Kg Front Load Washing Machine with Steam+, TurboWash 360, and Wi-Fi ThinQ control.',
    offers: [
      { retailerSlug: 'flipkart', price: 37990, originalPrice: 52990, availability: 'in_stock', rating: 4.5, reviewCount: 1620, deliveryInfo: 'Free delivery & demo', deliveryCharge: 0, returnPolicy: '10-day replacement' },
      { retailerSlug: 'reliance-digital', price: 38990, originalPrice: 52990, availability: 'in_stock', rating: 4.5, reviewCount: 310, deliveryInfo: 'Free scheduled delivery', deliveryCharge: 0, returnPolicy: '2-year + 10-year motor warranty' },
    ],
  },
  {
    brand: 'Anker',
    model: 'Prime 27650mAh 250W',
    title: 'Anker Prime 27,650mAh 250W 3-Port USB-C Power Bank - Black',
    categorySlug: 'accessories',
    variant: '27650mAh · 250W · Black',
    imageUrl: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=700&q=80',
    specs: { color: 'Black', connectivity: '2x USB-C + 1x USB-A (250W)' },
    description: 'Airline-approved 99.54Wh high-output laptop power bank with smart digital OLED status display.',
    offers: [
      { retailerSlug: 'amazon', price: 12999, originalPrice: 16999, availability: 'in_stock', rating: 4.7, reviewCount: 620, deliveryInfo: 'Free Prime delivery', deliveryCharge: 0, returnPolicy: '18-month Anker warranty' },
      { retailerSlug: 'flipkart', price: 13499, originalPrice: 16999, availability: 'in_stock', rating: 4.6, reviewCount: 195, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '7-day replacement' },
      { retailerSlug: 'croma', price: 13999, originalPrice: 16999, availability: 'in_stock', rating: 4.6, reviewCount: 82, deliveryInfo: 'Free delivery', deliveryCharge: 0, returnPolicy: '18-month brand warranty' },
    ],
  },
];

let cachedDemoListings: NormalizedListing[] | null = null;

export function getDemoListings(): NormalizedListing[] {
  if (cachedDemoListings) return cachedDemoListings;

  const list: NormalizedListing[] = [];

  for (const seed of DEMO_SEEDS) {
    const variantKey = buildVariantKey(seed.specs, seed.variant);
    const canonicalProductId = buildCanonicalId(seed.brand, seed.model, variantKey);

    for (const offer of seed.offers) {
      const retailerName = RETAILER_DISPLAY[offer.retailerSlug];
      const discountPercentage =
        offer.originalPrice && offer.originalPrice > offer.price
          ? Math.round(((offer.originalPrice - offer.price) / offer.originalPrice) * 100)
          : null;

      list.push({
        productId: `demo:${offer.retailerSlug}:${canonicalProductId}`,
        canonicalProductId,
        title: seed.title,
        productTitle: seed.title,
        brand: seed.brand,
        model: seed.model,
        categorySlug: seed.categorySlug,
        variant: seed.variant,
        variantKey,
        specs: seed.specs,
        price: offer.price,
        originalPrice: offer.originalPrice,
        discountPercentage,
        currency: 'INR',
        retailer: retailerName,
        retailerSlug: offer.retailerSlug,
        productUrl: buildStoreSearchUrl(offer.retailerSlug, `${seed.brand} ${seed.model} ${seed.variant}`),
        linkType: 'store_search',
        imageUrl: seed.imageUrl,
        availability: offer.availability,
        rating: offer.rating,
        reviewCount: offer.reviewCount,
        deliveryInfo: offer.deliveryInfo,
        deliveryCharge: offer.deliveryCharge,
        returnPolicy: offer.returnPolicy,
        source: 'demo',
        verificationStatus: 'unverified',
        lastVerified: null,
        lastUpdated: null,
        linkMessage: 'Opens live store search directly on the retailer website.',
      });
    }
  }

  cachedDemoListings = list;
  return cachedDemoListings;
}

export function getDemoDescriptionsMap(): Map<string, string> {
  const map = new Map<string, string>();
  for (const seed of DEMO_SEEDS) {
    const variantKey = buildVariantKey(seed.specs, seed.variant);
    const canonicalProductId = buildCanonicalId(seed.brand, seed.model, variantKey);
    map.set(canonicalProductId, seed.description);
  }
  return map;
}

export function searchDemoListingsForRetailer(
  retailerSlug: RetailerSlug,
  query: string
): NormalizedListing[] {
  const retailerItems = getDemoListings().filter((item) => item.retailerSlug === retailerSlug);
  const cleaned = query.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').trim();
  if (!cleaned) return retailerItems;

  const tokens = cleaned.split(/\s+/).filter(Boolean);
  return retailerItems.filter((item) => {
    const haystack = `${item.title} ${item.brand} ${item.model} ${item.variant} ${item.categorySlug}`
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ');
    const compactHaystack = haystack.replace(/\s+/g, '');
    return tokens.some(
      (token) => haystack.includes(token) || compactHaystack.includes(token)
    );
  });
}

export function findDemoListingByExternalId(
  retailerSlug: RetailerSlug,
  externalId: string,
  searchHint?: string
): NormalizedListing | null {
  const retailerItems = getDemoListings().filter((item) => item.retailerSlug === retailerSlug);
  const exact = retailerItems.find(
    (item) => item.productId.toLowerCase() === externalId.toLowerCase()
  );
  if (exact) return exact;

  if (searchHint) {
    const hintTokens = searchHint
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 1);
    if (hintTokens.length > 0) {
      let bestMatch: { item: NormalizedListing; score: number } | null = null;
      for (const item of retailerItems) {
        const hay = `${item.title} ${item.brand} ${item.model} ${item.variant}`
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, ' ');
        const score = hintTokens.filter((t) => hay.includes(t)).length;
        if (score >= Math.min(2, hintTokens.length) && (!bestMatch || score > bestMatch.score)) {
          bestMatch = { item, score };
        }
      }
      if (bestMatch) return bestMatch.item;
    }
  }

  return null;
}
