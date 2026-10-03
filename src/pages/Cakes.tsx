import React, { useEffect, useState } from 'react';
import { getProducts, getCategories } from '../services/productService';
import { Product } from '../types';
import ProductCard from '../components/ProductCard';
import { Filter, Search } from 'lucide-react';

const Cakes = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<{name: string, count: number}[]>([]);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState('popular');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const data = await getProducts();
      setProducts(data);
      setFilteredProducts(data);
      const cats = await getCategories();
      setCategories([{name: 'All', count: data.length}, ...cats]);
      setIsLoading(false);
    };
    fetchData();
  }, []);

  useEffect(() => {
    let result = products;

    // Filter by search
    if (searchTerm) {
      const lowerQuery = searchTerm.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(lowerQuery) || 
        p.category.toLowerCase().includes(lowerQuery) ||
        p.tags.some(t => t.toLowerCase().includes(lowerQuery))
      );
    }

    // Filter by category
    if (selectedCategory !== 'All') {
      result = result.filter(p => p.category === selectedCategory);
    }

    // Sort
    result = [...result].sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'newest') return b.id.localeCompare(a.id); // Mock sorting
      return b.rating - a.rating; // Popular
    });

    setFilteredProducts(result);
  }, [searchTerm, selectedCategory, sortBy, products]);

  return (
    <div className="bg-brand-softwhite min-h-screen">
      
      {/* Page Header */}
      <div className="bg-brand-blush/30 py-16 border-b border-brand-rose/20 text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-cream rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/4"></div>
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <span className="font-script text-2xl text-brand-strawberry mb-2 block">Our Collection</span>
          <h1 className="font-heading font-medium text-4xl md:text-5xl text-brand-brown mb-4">
            Signature Cakes
          </h1>
          <p className="text-brand-charcoal/70 max-w-lg mx-auto text-sm md:text-base">
            Handcrafted daily with premium ingredients, love, and a touch of magic. 
            Perfect for celebrations or just because.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
          
          {/* Sidebar / Filters */}
          <div className="w-full md:w-64 lg:w-72 flex-shrink-0 space-y-6">
            
            {/* Search */}
            <div className="relative">
              <input 
                type="text" 
                placeholder="Search flavors..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-brand-rose/40 rounded-[20px] pl-11 pr-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-brand-strawberry/50 shadow-sm transition-all focus:border-brand-strawberry/30 placeholder-brand-muted"
              />
              <Search size={18} className="absolute left-4 top-3.5 text-brand-rose" />
            </div>

            {/* Categories */}
            <div className="bg-white p-6 rounded-[24px] border border-brand-rose/20 shadow-boutique-sm">
              <h3 className="font-heading font-medium text-lg text-brand-brown mb-5 flex items-center">
                <Filter size={16} className="mr-2 text-brand-strawberry opacity-70" /> Categories
              </h3>
              <ul className="space-y-1">
                {categories.map(cat => (
                  <li key={cat.name}>
                    <button 
                      onClick={() => setSelectedCategory(cat.name)}
                      className={`flex items-center justify-between w-full text-left text-sm py-2 px-3 rounded-xl transition-all ${
                        selectedCategory === cat.name 
                          ? 'bg-brand-blush/50 text-brand-strawberry font-medium' 
                          : 'text-brand-charcoal hover:bg-brand-cream hover:text-brand-brown'
                      }`}
                    >
                      <span>{cat.name}</span>
                      <span className={`text-[11px] font-medium py-0.5 px-2 rounded-full ${
                        selectedCategory === cat.name ? 'bg-white text-brand-strawberry' : 'bg-brand-softwhite text-brand-muted'
                      }`}>
                        {cat.count}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Sort */}
            <div className="bg-white p-6 rounded-[24px] border border-brand-rose/20 shadow-boutique-sm">
              <h3 className="font-heading font-medium text-lg text-brand-brown mb-5">Sort By</h3>
              <div className="space-y-3 text-sm">
                {[
                  { value: 'popular', label: 'Most Popular' },
                  { value: 'newest', label: 'Newest Additions' },
                  { value: 'price-low', label: 'Price: Low to High' },
                  { value: 'price-high', label: 'Price: High to Low' },
                ].map((option) => (
                  <label key={option.value} className="flex items-center space-x-3 cursor-pointer group">
                    <div className="relative flex items-center justify-center w-4 h-4">
                      <input 
                        type="radio" 
                        name="sort" 
                        value={option.value} 
                        checked={sortBy === option.value} 
                        onChange={(e) => setSortBy(e.target.value)} 
                        className="peer appearance-none w-4 h-4 border border-brand-rose/60 rounded-full checked:border-brand-strawberry focus:outline-none focus:ring-2 focus:ring-brand-blush transition-all" 
                      />
                      <div className="absolute w-2 h-2 rounded-full bg-brand-strawberry opacity-0 peer-checked:opacity-100 transition-opacity"></div>
                    </div>
                    <span className={`transition-colors ${sortBy === option.value ? 'text-brand-brown font-medium' : 'text-brand-charcoal group-hover:text-brand-brown'}`}>
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Product Grid */}
          <div className="flex-grow">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1,2,3,4,5,6].map(i => (
                  <div key={i} className="bg-white rounded-[24px] overflow-hidden shadow-boutique border border-white h-[420px] animate-pulse">
                    <div className="bg-brand-blush/30 h-56 w-full"></div>
                    <div className="p-5 space-y-4">
                      <div className="h-4 bg-brand-cream rounded w-1/3"></div>
                      <div className="h-6 bg-brand-cream rounded w-3/4"></div>
                      <div className="h-4 bg-brand-cream rounded w-full"></div>
                      <div className="flex justify-between items-end pt-4">
                        <div className="h-6 bg-brand-cream rounded w-1/4"></div>
                        <div className="h-8 bg-brand-cream rounded-full w-8"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
                {filteredProducts.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="bg-white py-16 px-8 rounded-[32px] text-center shadow-boutique border border-white">
                <div className="w-24 h-24 bg-brand-blush rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="font-script text-5xl text-brand-strawberry/50">Oops</span>
                </div>
                <h3 className="font-heading font-medium text-2xl text-brand-brown mb-2">No matching cakes</h3>
                <p className="text-brand-charcoal/70 mb-8 max-w-md mx-auto">
                  We couldn't find any cakes that match your exact craving right now. 
                  Try exploring other flavors or categories.
                </p>
                <button 
                  onClick={() => {setSearchTerm(''); setSelectedCategory('All');}}
                  className="bg-brand-strawberry text-white px-8 py-3 rounded-full text-sm font-semibold hover:bg-brand-berry transition-all shadow-md inline-flex items-center"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cakes;
