export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  weight: string;
  servings: string;
  prepTimeHours: number;
  availability: 'AVAILABLE' | 'PRE_ORDER' | 'OUT_OF_STOCK';
  sku?: string;
  imageUrl?: string;
  isDefault: boolean;
}

export interface ProductOptionValue {
  id: string;
  label: string;
  priceModifier: number;
  isAvailable: boolean;
}

export interface ProductOptionGroup {
  id: string;
  name: string;
  inputType: 'SINGLE_SELECT' | 'MULTI_SELECT' | 'TEXT' | 'NONE';
  isRequired: boolean;
  maxChar?: number;
  maxSelections?: number;
  options: ProductOptionValue[];
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: number; // base price (starting price or fallback)
  category: string;
  categoryId: string;
  images: string[];
  rating: number;
  reviewCount: number;
  availability: 'AVAILABLE' | 'LIMITED' | 'PRE_ORDER' | 'SOLD_OUT' | 'BAKING' | 'READY';
  status: 'active' | 'draft' | 'archived';
  preparationTime: string;
  deliveryTime: string;
  leadTimeHours: number;
  flavor: string;
  sizes: string[]; // fallback for backward compatibility
  weight: string;
  servings: string;
  ingredients: string[];
  allergens: string[];
  tags: string[];
  dietaryTags?: string[];
  badges?: string[];
  storageInstructions?: string;
  servingInstructions?: string;
  isCustomizable?: boolean;
  variants?: ProductVariant[];
  optionGroups?: ProductOptionGroup[];
}

export interface SelectedOption {
  groupId: string;
  groupName: string;
  optionId: string;
  optionLabel: string;
  priceModifier: number;
}

export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  variantId: string;
  variantLabel: string;
  variantPrice: number;
  selectedOptions: SelectedOption[];
  cakeMessage: string;
  quantity: number;
  lineTotal: number;
  
  // Backward compatibility
  product?: Product;
  selectedSize?: string;
  message?: string;
}

export interface Order {
  orderId: string;
  customer: {
    name: string;
    phone: string;
    email: string;
  };
  items: CartItem[];
  deliveryAddress: string;
  deliveryLocation: { lat: number; lng: number } | null;
  distanceKm: number;
  deliveryMethod: 'store_delivery' | 'uber' | 'pickme';
  deliveryFee: number | 'To be confirmed';
  paymentMethod: 'online' | 'cod';
  paymentStatus: 'pending' | 'completed';
  orderStatus: 'ORDER RECEIVED' | 'ORDER CONFIRMED' | 'PREPARING' | 'BAKING' | 'READY' | 'OUT FOR DELIVERY' | 'DELIVERED';
  subtotal: number;
  total: number | string;
  createdAt: string;
  estimatedDelivery: string;
  notes: string;
}
