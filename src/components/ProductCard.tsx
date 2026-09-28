import React from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { formatCurrency } from '../utils/formatters';
import { Heart, ShoppingBag } from 'lucide-react';
import clsx from 'clsx';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  
  const favorite = isFavorite(product.id);
  const isAvailable = product.availability === 'AVAILABLE' || product.availability === 'READY' || product.availability === 'PRE_ORDER' || product.availability === 'LIMITED';

  return (
    <div className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-brand-rose/10 flex flex-col">
      <div className="relative overflow-hidden aspect-[4/3] bg-brand-softwhite">
        <Link to={`/cakes/\${product.slug}`}>
          <img 
            src={product.images[0]} 
            alt={product.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
        </Link>
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {product.availability === 'READY' && (
            <span className="bg-emerald-500 text-white text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded-sm shadow-sm">Ready to go</span>
          )}
          {product.availability === 'PRE_ORDER' && (
            <span className="bg-amber-500 text-white text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded-sm shadow-sm">Pre-Order</span>
          )}
          {product.availability === 'SOLD_OUT' && (
            <span className="bg-gray-500 text-white text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded-sm shadow-sm">Sold Out</span>
          )}
          {product.availability === 'LIMITED' && (
            <span className="bg-brand-strawberry text-white text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded-sm shadow-sm">Limited</span>
          )}
        </div>

        {/* Favorite Button */}
        <button 
          onClick={(e) => {
            e.preventDefault();
            toggleFavorite(product.id);
          }}
          className="absolute top-3 right-3 p-2 bg-white/80 backdrop-blur-sm rounded-full hover:bg-white transition-colors shadow-sm"
        >
          <Heart size={18} className={clsx("transition-colors", favorite ? "fill-brand-strawberry text-brand-strawberry" : "text-brand-charcoal hover:text-brand-strawberry")} />
        </button>
      </div>

      <div className="p-5 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-1">
          <span className="text-xs font-medium text-brand-strawberry uppercase tracking-wider">{product.category}</span>
          <div className="flex items-center text-amber-500 text-xs font-medium">
            <span className="mr-1">★</span>
            {product.rating}
          </div>
        </div>
        
        <Link to={`/cakes/\${product.slug}`} className="block group-hover:text-brand-strawberry transition-colors">
          <h3 className="font-heading font-semibold text-lg text-brand-brown mb-2 line-clamp-1">{product.name}</h3>
        </Link>
        
        <p className="text-brand-charcoal/70 text-sm mb-4 line-clamp-2 flex-grow">{product.shortDescription}</p>
        
        <div className="flex items-center justify-between mt-auto">
          <span className="font-semibold text-brand-brown">{formatCurrency(product.price)}</span>
          
          <button 
            onClick={() => {
              if (isAvailable) {
                addToCart(product, 1, product.sizes[0]);
              }
            }}
            disabled={!isAvailable}
            className={clsx(
              "flex items-center justify-center p-2.5 rounded-full transition-all",
              isAvailable 
                ? "bg-brand-blush text-brand-strawberry hover:bg-brand-strawberry hover:text-white"
                : "bg-gray-100 text-gray-400 cursor-not-allowed"
            )}
            aria-label="Add to cart"
          >
            <ShoppingBag size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
