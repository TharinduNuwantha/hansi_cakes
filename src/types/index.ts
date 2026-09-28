export interface Product {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: number;
  category: string;
  images: string[];
  rating: number;
  reviewCount: number;
  availability: 'AVAILABLE' | 'LIMITED' | 'PRE_ORDER' | 'SOLD_OUT' | 'BAKING' | 'READY';
  preparationTime: string;
  deliveryTime: string;
  flavor: string;
  sizes: string[];
  weight: string;
  servings: string;
  ingredients: string[];
  allergens: string[];
  tags: string[];
  isCustomizable?: boolean;
}

export interface CartItem {
  id: string; // unique for the cart item
  productId: string;
  product: Product;
  quantity: number;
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
