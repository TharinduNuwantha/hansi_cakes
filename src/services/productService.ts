import { Product } from '../types';

const MOCK_PRODUCTS: Product[] = [
  {
    id: 'HC-CAKE-001',
    name: 'Strawberry Dream Cake',
    slug: 'strawberry-dream-cake',
    shortDescription: 'Fresh strawberry cream cake with vanilla sponge.',
    description: 'A delicate and moist vanilla sponge layered with our signature fresh strawberry cream. Made with real, hand-picked strawberries, this cake is a perfect blend of sweet and tart. Decorated with fresh strawberries and edible flowers, it is an absolute dream for any celebration.',
    price: 4500,
    category: 'Birthday Cakes',
    images: ['/images/strawberry_dream_cake_1790580134016.jpg'],
    rating: 4.8,
    reviewCount: 42,
    availability: 'AVAILABLE',
    preparationTime: '4-6 hours',
    deliveryTime: '1-2 hours',
    flavor: 'Strawberry Vanilla',
    sizes: ['6 inch (0.5 kg)', '8 inch (1 kg)', '10 inch (1.5 kg)'],
    weight: '1 kg (Default)',
    servings: '8-10 servings',
    ingredients: ['Wheat Flour', 'Sugar', 'Eggs', 'Fresh Cream', 'Fresh Strawberries', 'Vanilla Extract', 'Butter'],
    allergens: ['Gluten', 'Dairy', 'Eggs'],
    tags: ['strawberry', 'birthday', 'bestseller', 'fresh cream'],
    isCustomizable: true,
  },
  {
    id: 'HC-CAKE-002',
    name: 'Chocolate Truffle Decadence',
    slug: 'chocolate-truffle-decadence',
    shortDescription: 'Rich, moist dark chocolate cake with smooth truffle ganache.',
    description: 'For the ultimate chocolate lover. This decadent creation features alternating layers of rich, fudgy chocolate cake and silky dark chocolate truffle ganache. Finished with chocolate shards and subtle gold leaf accents, it\'s an elegant centerpiece for any occasion.',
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
    images: ['/images/strawberry_dream_cake_1790580134016.jpg'], // Reusing image for demo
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
    images: ['/images/bento_cake_1790580260808.jpg'], // Reusing image for demo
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
    images: ['/images/strawberry_dream_cake_1790580134016.jpg'], // Reusing image for demo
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

const API_URL = 'http://localhost:8787/api';

export const getProducts = async (): Promise<Product[]> => {
  try {
    const response = await fetch(`${API_URL}/products`);
    if (response.ok) {
      const data = await response.json();
      // Map API data to our frontend Product type, merging with mock data if needed
      // Currently using MOCK_PRODUCTS as a fallback because the API schema 
      // doesn't have all the detailed arrays (sizes, ingredients, etc) yet.
      if (data && data.length > 0) {
        return data.map((d: any) => ({
          id: d.id,
          name: d.name,
          slug: d.slug,
          shortDescription: d.description,
          description: d.description,
          price: d.base_price,
          category: d.category_id,
          images: [d.image_url],
          rating: 5.0,
          reviewCount: 1,
          availability: 'AVAILABLE',
          preparationTime: '2-3 hours',
          deliveryTime: '1 hour',
          flavor: 'Default',
          sizes: ['Standard'],
          weight: '1kg',
          servings: '8 servings',
          ingredients: ['Flour', 'Sugar'],
          allergens: ['Dairy'],
          tags: ['cake'],
          isCustomizable: false,
        }));
      }
    }
  } catch (error) {
    console.warn('Failed to fetch from API, falling back to mock data', error);
  }
  
  // Fallback
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(MOCK_PRODUCTS);
    }, 500);
  });
};

export const getProductBySlug = async (slug: string): Promise<Product | undefined> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(MOCK_PRODUCTS.find((p) => p.slug === slug));
    }, 300);
  });
};

export const getCategories = (): { name: string; count: number }[] => {
  const categoryMap = new Map<string, number>();
  MOCK_PRODUCTS.forEach(p => {
    categoryMap.set(p.category, (categoryMap.get(p.category) || 0) + 1);
  });
  return Array.from(categoryMap.entries()).map(([name, count]) => ({ name, count }));
};

export const searchProducts = async (query: string): Promise<Product[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const lowerQuery = query.toLowerCase();
      resolve(MOCK_PRODUCTS.filter(p => 
        p.name.toLowerCase().includes(lowerQuery) || 
        p.category.toLowerCase().includes(lowerQuery) ||
        p.tags.some(t => t.toLowerCase().includes(lowerQuery))
      ));
    }, 300);
  });
};
