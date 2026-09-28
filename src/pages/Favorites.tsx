import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useFavorites } from '../context/FavoritesContext';
import { getProducts } from '../services/productService';
import { Product } from '../types';
import ProductCard from '../components/ProductCard';
import { Heart } from 'lucide-react';

const Favorites = () => {
  const { favorites } = useFavorites();
  const [favoriteProducts, setFavoriteProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchFavs = async () => {
      setIsLoading(true);
      const allProducts = await getProducts();
      setFavoriteProducts(allProducts.filter(p => favorites.includes(p.id)));
      setIsLoading(false);
    };
    fetchFavs();
  }, [favorites]);

  if (!isLoading && favoriteProducts.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 bg-brand-softwhite">
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm border border-brand-rose/20 text-brand-rose">
          <Heart size={40} />
        </div>
        <h2 className="font-heading font-bold text-3xl text-brand-brown mb-3">No favorites yet</h2>
        <p className="text-brand-charcoal/70 mb-8 text-center max-w-md">Save your favorite cakes here to easily find them later.</p>
        <Link to="/cakes" className="bg-brand-strawberry text-white px-8 py-3.5 rounded-full font-medium hover:bg-brand-brown transition-all shadow-lg shadow-brand-strawberry/20">
          Discover Cakes
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-brand-softwhite min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 mb-8">
          <Heart size={28} className="text-brand-strawberry fill-brand-strawberry" />
          <h1 className="font-heading font-bold text-3xl md:text-4xl text-brand-brown">
            My Favorites
          </h1>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1,2,3,4].map(i => (
              <div key={i} className="bg-white rounded-2xl h-80 animate-pulse border border-brand-rose/10"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {favoriteProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
