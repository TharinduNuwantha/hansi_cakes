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
  availability: 'AVAILABLE' | 'SOLD_OUT' | 'PRE_ORDER' | 'BAKING' | 'READY' | 'LIMITED';
  preparationTime: string;
  deliveryTime: string;
  flavor: string;
  sizes: string[];
  weight: string;
  servings: string;
  ingredients: string[];
  allergens: string[];
  tags: string[];
  isCustomizable: boolean;
}

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'HC-CAKE-001',
    name: 'Strawberry Dream Classic',
    slug: 'strawberry-dream-classic',
    shortDescription: 'Our signature vanilla sponge with fresh strawberries and light cream.',
    description: 'A delicate vanilla bean sponge layered with house-made strawberry compote, fresh sliced strawberries, and our signature lightly sweetened whipped cream. Decorated with fresh berries and edible flowers.',
    price: 4500,
    category: 'Birthday Cakes',
    images: ['/images/strawberry_dream_cake_1790580134016.jpg'],
    rating: 4.8,
    reviewCount: 124,
    availability: 'AVAILABLE',
    preparationTime: '4-6 hours',
    deliveryTime: '1-2 hours',
    flavor: 'Vanilla & Strawberry',
    sizes: ['6 inch (0.5 kg)', '8 inch (1 kg)', '10 inch (1.5 kg)'],
    weight: '1 kg (Default)',
    servings: '8-10 servings',
    ingredients: ['Wheat Flour', 'Sugar', 'Eggs', 'Fresh Strawberries', 'Heavy Cream', 'Vanilla Bean Paste', 'Butter'],
    allergens: ['Gluten', 'Dairy', 'Eggs'],
    tags: ['strawberry', 'birthday', 'classic', 'fruit'],
    isCustomizable: true,
  },
  {
    id: 'HC-CAKE-002',
    name: 'Decadent Chocolate Truffle',
    slug: 'decadent-chocolate-truffle',
    shortDescription: 'Rich, dense chocolate cake layered with silky chocolate ganache.',
    description: 'For the ultimate chocolate lover. Dense, fudgy chocolate cake layers enveloped in a silky, rich dark chocolate ganache. Finished with chocolate curls and a dusting of premium cocoa powder.',
    price: 5200,
    category: 'Chocolate Cakes',
    images: ['/images/chocolate_truffle_cake_1790580187766.jpg'],
    rating: 4.9,
    reviewCount: 56,
    availability: 'AVAILABLE',
    preparationTime: '4-6 hours',
    deliveryTime: '1-2 hours',
    flavor: 'Dark Chocolate',
    sizes: ['6 inch (0.5 kg)', '8 inch (1 kg)', '10 inch (1.5 kg)'],
    weight: '1 kg (Default)',
    servings: '8-10 servings',
    ingredients: ['Wheat Flour', 'Sugar', 'Eggs', 'Cocoa Powder', 'Dark Chocolate', 'Heavy Cream', 'Butter'],
    allergens: ['Gluten', 'Dairy', 'Eggs'],
    tags: ['chocolate', 'anniversary', 'rich', 'truffle'],
    isCustomizable: true,
  },
  {
    id: 'HC-CAKE-003',
    name: 'Pastel Love Bento Cake',
    slug: 'pastel-love-bento-cake',
    shortDescription: 'Cute mini cake perfect for a sweet surprise for one or two.',
    description: 'Our signature bento cake comes in a charming mini box. Featuring pastel pink frosting, an elegant piped border, and a tiny red heart in the center. Perfect for small celebrations, anniversaries, or "just because" moments.',
    price: 1800,
    category: 'Bento Cakes',
    images: ['/images/bento_cake_1790580260808.jpg'],
    rating: 4.7,
    reviewCount: 128,
    availability: 'READY',
    preparationTime: '2 hours',
    deliveryTime: '1 hour',
    flavor: 'Vanilla Bean',
    sizes: ['4 inch (Mini)'],
    weight: '300g',
    servings: '1-2 servings',
    ingredients: ['Wheat Flour', 'Sugar', 'Eggs', 'Buttercream', 'Vanilla Extract'],
    allergens: ['Gluten', 'Dairy', 'Eggs'],
    tags: ['bento', 'cute', 'gift', 'mini'],
    isCustomizable: true,
  },
  {
    id: 'HC-CAKE-004',
    name: 'Classic Floral Wedding Cake',
    slug: 'classic-floral-wedding-cake',
    shortDescription: 'Elegant three-tier wedding cake with soft cream frosting and fresh roses.',
    description: 'A breathtaking three-tier masterpiece for your special day. Soft vanilla sponge layered with raspberry preserve and white chocolate buttercream. Adorned with fresh, delicate pink roses and subtle gold leaf accents.',
    price: 35000,
    category: 'Wedding Cakes',
    images: ['/images/wedding_cake_1790580287448.jpg'],
    rating: 5.0,
    reviewCount: 12,
    availability: 'PRE_ORDER',
    preparationTime: '3-5 days',
    deliveryTime: 'Scheduled',
    flavor: 'Vanilla & Raspberry',
    sizes: ['Three Tier (Serves 50)'],
    weight: '5 kg',
    servings: '50 servings',
    ingredients: ['Wheat Flour', 'Sugar', 'Eggs', 'White Chocolate', 'Butter', 'Vanilla Extract', 'Raspberry Preserve'],
    allergens: ['Gluten', 'Dairy', 'Eggs'],
    tags: ['wedding', 'elegant', 'floral', 'tier'],
    isCustomizable: true,
  },
  {
    id: 'HC-CAKE-005',
    name: 'Red Velvet Romance',
    slug: 'red-velvet-romance',
    shortDescription: 'Classic red velvet cake with signature cream cheese frosting.',
    description: 'Our beloved Red Velvet cake is incredibly soft and moist with a subtle cocoa flavor. Layered and covered with our tangy and sweet signature cream cheese frosting. The perfect balance of flavors.',
    price: 4800,
    category: 'Anniversary Cakes',
    images: ['/images/strawberry_dream_cake_1790580134016.jpg'],
    rating: 4.6,
    reviewCount: 38,
    availability: 'LIMITED',
    preparationTime: '4-6 hours',
    deliveryTime: '1-2 hours',
    flavor: 'Red Velvet',
    sizes: ['6 inch (0.5 kg)', '8 inch (1 kg)'],
    weight: '1 kg',
    servings: '8-10 servings',
    ingredients: ['Wheat Flour', 'Sugar', 'Eggs', 'Cocoa Powder', 'Cream Cheese', 'Butter', 'Buttermilk'],
    allergens: ['Gluten', 'Dairy', 'Eggs'],
    tags: ['red velvet', 'anniversary', 'cream cheese'],
    isCustomizable: true,
  },
  {
    id: 'HC-CAKE-006',
    name: 'Vanilla Bean Cupcake Box',
    slug: 'vanilla-bean-cupcake-box',
    shortDescription: 'Box of 6 delicate vanilla bean cupcakes with pastel buttercream.',
    description: 'Perfect for sharing. Six of our fluffy, moist vanilla bean cupcakes topped with smooth, pastel-colored Swiss meringue buttercream. Beautifully packaged in our signature gift box.',
    price: 2400,
    category: 'Cupcakes',
    images: ['/images/bento_cake_1790580260808.jpg'],
    rating: 4.8,
    reviewCount: 85,
    availability: 'SOLD_OUT',
    preparationTime: '3 hours',
    deliveryTime: '1-2 hours',
    flavor: 'Vanilla',
    sizes: ['Box of 6'],
    weight: '400g',
    servings: '6 servings',
    ingredients: ['Wheat Flour', 'Sugar', 'Eggs', 'Butter', 'Vanilla Bean Paste'],
    allergens: ['Gluten', 'Dairy', 'Eggs'],
    tags: ['cupcakes', 'gift', 'vanilla'],
    isCustomizable: false,
  },
  {
    id: 'HC-CAKE-007',
    name: 'Mango Passion Delight',
    slug: 'mango-passion-delight',
    shortDescription: 'Tropical mango mousse cake with passion fruit glaze.',
    description: 'A refreshing tropical escape. Light vanilla sponge layered with airy mango mousse and topped with a tangy passion fruit mirror glaze. Perfect for warm days and vibrant celebrations.',
    price: 4900,
    category: 'Birthday Cakes',
    images: ['/images/strawberry_dream_cake_1790580134016.jpg'],
    rating: 4.7,
    reviewCount: 22,
    availability: 'BAKING',
    preparationTime: '5-7 hours',
    deliveryTime: '1-2 hours',
    flavor: 'Mango & Passion Fruit',
    sizes: ['8 inch (1 kg)'],
    weight: '1 kg',
    servings: '8-10 servings',
    ingredients: ['Wheat Flour', 'Sugar', 'Eggs', 'Mango Puree', 'Passion Fruit', 'Heavy Cream', 'Gelatin'],
    allergens: ['Gluten', 'Dairy', 'Eggs'],
    tags: ['tropical', 'fruit', 'mousse'],
    isCustomizable: true,
  },
];

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8787/api';

export const CATEGORY_NAMES: Record<string, string> = {
  'cat_1': 'Birthday Cakes',
  'cat_2': 'Chocolate Cakes',
  'cat_3': 'Bento Cakes',
  'cat_4': 'Wedding Cakes',
  'cat_5': 'Anniversary Cakes',
  'cat_6': 'Cupcakes'
};

export const getProducts = async (): Promise<Product[]> => {
  try {
    const response = await fetch(`${API_URL}/products`);
    if (response.ok) {
      const data = await response.json();
      if (data && data.length > 0) {
        return data.map((d: any) => ({
          id: d.id,
          name: d.name,
          slug: d.slug,
          shortDescription: d.short_description || d.description,
          description: d.description,
          price: d.base_price,
          categoryId: d.category_id,
          category: CATEGORY_NAMES[d.category_id] || d.category_id || 'Signature Cakes',
          images: [d.image_url || '/images/strawberry_dream_cake_1790580134016.jpg'],
          rating: d.rating ?? 5.0,
          reviewCount: d.review_count ?? 18,
          availability: d.availability || 'AVAILABLE',
          status: d.status || 'active',
          preparationTime: d.preparation_time || '2-3 hours',
          deliveryTime: d.delivery_time || '1 hour',
          leadTimeHours: d.lead_time_hours || 4,
          flavor: d.flavor || 'Vanilla Bean',
          sizes: d.sizes ? (typeof d.sizes === 'string' && d.sizes.startsWith('[') ? JSON.parse(d.sizes) : (typeof d.sizes === 'string' ? d.sizes.split(',') : d.sizes)) : ['6 inch (0.5 kg)', '8 inch (1 kg)'],
          weight: d.weight || '1kg',
          servings: d.servings || '8 servings',
          ingredients: d.ingredients ? (typeof d.ingredients === 'string' && d.ingredients.startsWith('[') ? JSON.parse(d.ingredients) : (typeof d.ingredients === 'string' ? d.ingredients.split(',') : d.ingredients)) : ['Flour', 'Butter', 'Eggs', 'Sugar', 'Pure Vanilla'],
          allergens: d.allergens ? (typeof d.allergens === 'string' && d.allergens.startsWith('[') ? JSON.parse(d.allergens) : (typeof d.allergens === 'string' ? d.allergens.split(',') : d.allergens)) : ['Dairy', 'Eggs', 'Gluten'],
          tags: d.tags ? (typeof d.tags === 'string' && d.tags.startsWith('[') ? JSON.parse(d.tags) : (typeof d.tags === 'string' ? d.tags.split(',') : d.tags)) : ['fresh', 'handcrafted'],
          isCustomizable: d.is_customizable === 1,
        }));
      }
    }
  } catch (error) {
    console.error('Failed to fetch from API, falling back to curated collection:', error);
  }
  
  return MOCK_PRODUCTS; // Resilient fallback ensures storefront is always beautifully populated
};

export const getProductBySlug = async (slug: string): Promise<Product | undefined> => {
  try {
    const response = await fetch(`${API_URL}/products/${slug}`);
    if (response.ok) {
      const d = await response.json();
      return {
        ...d,
        category: CATEGORY_NAMES[d.categoryId] || d.categoryId || 'Signature Cakes'
      };
    }
  } catch (error) {
    console.error(`Failed to fetch product ${slug} from API, falling back to mock:`, error);
  }
  
  const products = await getProducts();
  return products.find((p) => p.slug === slug);
};

export const getCategories = async (): Promise<{ name: string; count: number }[]> => {
  const products = await getProducts();
  const categoryMap = new Map<string, number>();

  products.forEach(p => {
    const name = CATEGORY_NAMES[p.category] || p.category;
    categoryMap.set(name, (categoryMap.get(name) || 0) + 1);
  });
  
  return Array.from(categoryMap.entries()).map(([name, count]) => ({ name, count }));
};

export const searchProducts = async (query: string): Promise<Product[]> => {
  const products = await getProducts();
  const lowerQuery = query.toLowerCase();
  
  return products.filter(p => 
    p.name.toLowerCase().includes(lowerQuery) || 
    p.category.toLowerCase().includes(lowerQuery) ||
    p.tags.some(t => t.toLowerCase().includes(lowerQuery))
  );
};
