export interface Category {
  id: string;
  name: string;
  description?: string;
  image?: string;
  active: boolean;
}

export interface Message {
  id: string;
  userId: string;
  userName: string;
  text: string;
  timestamp: number;
  isAdmin: boolean;
}

export interface Product {
  id: string;
  name: string;
  brandName: string;
  genericName: string;
  composition: string;
  category: string;
  shortDescription: string;
  longDescription: string;
  highlights: string[];
  mrp: number;
  discount: number;
  finalPrice: number;
  gst: number;
  prescriptionRequired: boolean;
  packSize: string;
  
  // Media
  images: string[];
  bannerImage?: string;
  youtubeUrl?: string;
  view360Url?: string;
  
  // Stock & Variations
  variations: ProductVariation[];
  sku: string;
  stock: number;
  lowStockAlert: number;
  isOutOfStock: boolean;
  canBackorder: boolean;
  expiryDate: number;
  batchNumber: string;
  
  // Medical Info
  medicalInfo: {
    uses: string;
    dosage: string;
    whenToTake: string;
    duration: string;
    sideEffects: string;
    warnings: string;
    storage: string;
    overdose: string;
    interactions: string;
    pregnancySafety: string;
    breastfeedingSafety: string;
  };
  
  // Metadata
  rating: number;
  reviewsCount: number;
  featured: boolean;
  status: 'draft' | 'published';
  showManufacturer: boolean;
  manufacturer: {
    name: string;
    details: string;
    licenseNumber: string;
  };
  seo: {
    title: string;
    description: string;
    slug: string;
  };
}

export interface ProductVariation {
  id: string;
  packSize: string;
  strength: string;
  flavor?: string;
  price: number;
  stock: number;
  image?: string;
}

export interface User {
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: 'user' | 'admin';
  isOnline: boolean;
  lastSeen: number;
  
  // Personalization
  profile?: {
    type: 'Child' | 'Adult Male' | 'Adult Female' | 'Senior';
    age?: number;
    weight?: number;
    allergies: string[];
    diseases: string[];
  };
  
  location?: {
    lat?: number;
    lng?: number;
    address?: string;
    pincode?: string;
    city?: string;
    state?: string;
    landmark?: string;
    isPrimary?: boolean;
    type?: 'Home' | 'Work' | 'Other';
  };
  
  addresses?: {
    id: string;
    address: string;
    pincode: string;
    city: string;
    state: string;
    landmark?: string;
    type: 'Home' | 'Work' | 'Other';
    isPrimary: boolean;
  }[];
  
  wishlist: string[]; // Product IDs
}

export interface CartItem extends Product {
  quantity: number;
  selectedVariationId?: string;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered';
  createdAt: number;
  location: string;
  prescriptionImage?: string;
  isSubscription?: boolean;
  refillInterval?: number; // days
}

export interface Coupon {
  id: string;
  code: string;
  discountPercent: number;
  maxDiscount: number;
  minOrder: number;
  expiryDate: number;
  active: boolean;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  images?: string[];
  isVerified: boolean;
  helpfulVotes: number;
  adminReply?: string;
  timestamp: number;
}
