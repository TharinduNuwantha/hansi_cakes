import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { formatCurrency } from '../utils/formatters';
import { Heart, ShoppingBag, Check, Star, Sparkles } from 'lucide-react';
import clsx from 'clsx';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [justAdded, setJustAdded] = useState(false);
  
  const favorite = isFavorite(product.id);
  const isAvailable = product.availability === 'AVAILABLE' || product.availability === 'READY' || product.availability === 'PRE_ORDER' || product.availability === 'LIMITED';

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAvailable) return;
    
    addToCart(product, 1, product.sizes?.[0] || 'Standard');
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <div className="group bg-white rounded-[22px] overflow-hidden shadow-boutique hover:shadow-boutique-hover transition-all duration-300 border border-brand-rose/25 flex flex-col hover:-translate-y-1">
      {/* Visual Canvas Area */}
      <div className="relative overflow-hidden aspect-[4/3] bg-brand-cream/60">
        <Link to={`/cakes/${product.slug}`} className="block w-full h-full">
          <img 
            src={product.images[0]} 
            alt={product.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            loading="lazy"
          />
        </Link>

        {/* Subtle Warm Gradient Vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-black/5 pointer-events-none opacity-40 group-hover:opacity-20 transition-opacity"></div>
        
        {/* Availability Badge */}
        <div className="absolute top-3.5 left-3.5 flex flex-col gap-1.5 z-10">
          {product.availability === 'READY' && (
            <span className="bg-brand-sage/90 text-white text-[11px] font-medium tracking-wide px-2.5 py-1 rounded-full shadow-xs backdrop-blur-xs flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
              Fresh Today
            </span>
          )}
          {product.availability === 'PRE_ORDER' && (
            <span className="bg-brand-gold/90 text-white text-[11px] font-medium tracking-wide px-2.5 py-1 rounded-full shadow-xs backdrop-blur-xs">
              Bespoke Order
            </span>
          )}
          {product.availability === 'LIMITED' && (
            <span className="bg-brand-strawberry/90 text-white text-[11px] font-medium tracking-wide px-2.5 py-1 rounded-full shadow-xs backdrop-blur-xs">
              Limited Batch
            </span>
          )}
          {product.availability === 'SOLD_OUT' && (
            <span className="bg-brand-charcoal/80 text-white text-[11px] font-medium tracking-wide px-2.5 py-1 rounded-full shadow-xs">
              Sold Out
            </span>
          )}
        </div>

        {/* Wishlist Heart Button */}
        <button 
          onClick={(e) => {
            e.preventDefault();
            toggleFavorite(product.id);
          }}
          aria-label={favorite ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-3.5 right-3.5 p-2.5 bg-white/90 backdrop-blur-md rounded-full hover:bg-white text-brand-charcoal hover:text-brand-strawberry transition-all shadow-xs z-10 group/heart"
        >
          <Heart 
            size={17} 
            className={clsx(
              "transition-all duration-300", 
              favorite ? "fill-brand-strawberry text-brand-strawberry scale-110" : "text-brand-charcoal/70 group-hover/heart:text-brand-strawberry"
            )} 
          />
        </button>

        {/* Flavor / Servings subtle bottom tag overlay */}
        {product.flavor && (
          <div className="absolute bottom-2.5 left-3.5 z-10">
            <span className="bg-white/90 backdrop-blur-md text-brand-brown text-[11px] font-medium px-2.5 py-0.5 rounded-full shadow-xs border border-white/40">
              {product.flavor}
            </span>
          </div>
        )}
      </div>

      {/* Product Details Content */}
      <div className="p-5 flex flex-col flex-grow bg-white">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-[11px] font-semibold tracking-wider uppercase text-brand-strawberry/90">
            {product.category}
          </span>
          <div className="flex items-center text-amber-500 text-xs font-semibold">
            <Star size={13} className="fill-amber-400 text-amber-400 mr-1" />
            <span>{product.rating?.toFixed(1) || '5.0'}</span>
            <span className="text-brand-muted text-[10px] ml-1">({product.reviewCount || 12})</span>
          </div>
        </div>
        
        <Link to={`/cakes/${product.slug}`} className="block group-hover:text-brand-strawberry transition-colors">
          <h3 className="font-heading font-semibold text-lg text-brand-brown leading-snug line-clamp-1 mb-1.5">
            {product.name}
          </h3>
        </Link>
        
        <p className="text-brand-charcoal/75 text-xs leading-relaxed line-clamp-2 mb-4 flex-grow">
          {product.shortDescription}
        </p>
        
        {/* Price & Action Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-brand-blush mt-auto">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-brand-muted block font-medium">Starting at</span>
            <span className="font-heading font-bold text-lg text-brand-brown">
              {formatCurrency(product.price)}
            </span>
          </div>
          
          <button 
            onClick={handleQuickAdd}
            disabled={!isAvailable}
            className={clsx(
              "flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition-all duration-200 shadow-xs",
              justAdded
                ? "bg-brand-sage text-white"
                : isAvailable 
                  ? "bg-brand-blush text-brand-strawberry hover:bg-brand-strawberry hover:text-white border border-brand-rose/40"
                  : "bg-gray-100 text-gray-400 cursor-not-allowed border border-transparent"
            )}
            aria-label="Add cake to box"
          >
            {justAdded ? (
              <>
                <Check size={14} className="stroke-[2.5]" />
                <span>Added!</span>
              </>
            ) : (
              <>
                <ShoppingBag size={14} />
                <span>{product.sizes && product.sizes.length > 1 ? 'Quick Add' : 'Add to Box'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
