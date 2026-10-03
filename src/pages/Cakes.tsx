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
    <div className="bg-brand-softwhite min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-heading font-bold text-3xl md:text-4xl text-brand-brown mb-8 text-center md:text-left">
          Shop Our Cakes
        </h1>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar / Filters */}
          <div className="w-full md:w-64 flex-shrink-0 space-y-8">
            <div>
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Search cakes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white border border-brand-rose/40 rounded-full pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-strawberry/50"
                />
                <Search size={18} className="absolute left-3.5 top-3 text-brand-charcoal/50" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-brand-rose/20 shadow-sm">
              <h3 className="font-heading font-semibold text-lg text-brand-brown mb-4 flex items-center">
                <Filter size={18} className="mr-2 text-brand-strawberry" /> Categories
              </h3>
              <ul className="space-y-3">
                {categories.map(cat => (
                  <li key={cat.name}>
                    <button 
                      onClick={() => setSelectedCategory(cat.name)}
                      className={`flex items-center justify-between w-full text-left text-sm \${selectedCategory === cat.name ? 'text-brand-strawberry font-medium' : 'text-brand-charcoal hover:text-brand-strawberry'}`}
                    >
                      <span>{cat.name}</span>
                      <span className="bg-brand-blush/50 text-brand-brown/70 text-xs py-0.5 px-2 rounded-full">
                        {cat.count}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-brand-rose/20 shadow-sm">
              <h3 className="font-heading font-semibold text-lg text-brand-brown mb-4">Sort By</h3>
              <div className="space-y-3 text-sm">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input type="radio" name="sort" value="popular" checked={sortBy === 'popular'} onChange={(e) => setSortBy(e.target.value)} className="text-brand-strawberry focus:ring-brand-strawberry" />
                  <span className="text-brand-charcoal">Most Popular</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input type="radio" name="sort" value="newest" checked={sortBy === 'newest'} onChange={(e) => setSortBy(e.target.value)} className="text-brand-strawberry focus:ring-brand-strawberry" />
                  <span className="text-brand-charcoal">Newest</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input type="radio" name="sort" value="price-low" checked={sortBy === 'price-low'} onChange={(e) => setSortBy(e.target.value)} className="text-brand-strawberry focus:ring-brand-strawberry" />
                  <span className="text-brand-charcoal">Price: Low to High</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input type="radio" name="sort" value="price-high" checked={sortBy === 'price-high'} onChange={(e) => setSortBy(e.target.value)} className="text-brand-strawberry focus:ring-brand-strawberry" />
                  <span className="text-brand-charcoal">Price: High to Low</span>
                </label>
              </div>
            </div>
          </div>

          {/* Product Grid */}
          <div className="flex-grow">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1,2,3,4,5,6].map(i => (
                  <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-brand-rose/10 h-80 animate-pulse">
                    <div className="bg-gray-200 h-48 w-full"></div>
                    <div className="p-4 space-y-3">
                      <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                      <div className="h-5 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-200 rounded w-full"></div>
                      <div className="h-6 bg-gray-200 rounded w-1/3 mt-4"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="bg-white p-12 rounded-3xl text-center border border-brand-rose/20">
                <div className="w-20 h-20 bg-brand-blush rounded-full flex items-center justify-center mx-auto mb-6 text-brand-strawberry">
                  <Search size={32} />
                </div>
                <h3 className="font-heading font-semibold text-2xl text-brand-brown mb-2">No cakes found</h3>
                <p className="text-brand-charcoal/70 mb-6">We couldn't find any cakes matching your current filters.</p>
                <button 
                  onClick={() => {setSearchTerm(''); setSelectedCategory('All');}}
                  className="bg-brand-strawberry text-white px-6 py-2 rounded-full hover:bg-brand-brown transition-colors"
                >
                  Clear Filters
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
