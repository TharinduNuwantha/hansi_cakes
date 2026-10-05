import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getProductBySlug } from '../services/productService';
import { Product } from '../types';
import { formatCurrency } from '../utils/formatters';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { ArrowLeft, Heart, Info, Minus, Plus, ShoppingBag, Star, Clock } from 'lucide-react';
import clsx from 'clsx';
import toast from 'react-hot-toast';

const CakeDetails = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('');
  const [message, setMessage] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    const fetchProduct = async () => {
      if (!slug) return;
      setIsLoading(true);
      const data = await getProductBySlug(slug);
      if (data) {
        setProduct(data);
        if (data.sizes && data.sizes.length > 0) {
          setSelectedSize(data.sizes[0]);
        }
      }
      setIsLoading(false);
    };
    fetchProduct();
  }, [slug]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-softwhite">
        <div className="w-16 h-16 border-4 border-brand-rose border-t-brand-strawberry rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center bg-brand-softwhite p-4 text-center">
        <div className="w-24 h-24 bg-brand-blush rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="font-script text-5xl text-brand-strawberry/50">Oops</span>
        </div>
        <h2 className="font-heading font-medium text-3xl text-brand-brown mb-4">Cake Not Found</h2>
        <p className="text-brand-charcoal/70 mb-8 max-w-md">We couldn't find the sweet treat you're looking for. It may have been retired from our collection.</p>
        <Link to="/cakes" className="bg-brand-strawberry text-white px-8 py-3.5 rounded-full hover:bg-brand-berry transition-all shadow-boutique font-semibold text-sm">
          Browse Collection
        </Link>
      </div>
    );
  }

  const favorite = isFavorite(product.id);
  const isAvailable = product.availability === 'AVAILABLE' || product.availability === 'READY' || product.availability === 'PRE_ORDER' || product.availability === 'LIMITED';

  const handleAddToCart = () => {
    if (isAdding) return;
    setIsAdding(true);
    addToCart(product, quantity, selectedSize, message);
    toast.success(
      <div className="flex flex-col">
        <span className="font-semibold text-brand-charcoal">{product.name}</span>
        <span className="text-sm text-brand-charcoal/70">Added to your sweet box!</span>
      </div>,
      { duration: 3000 }
    );
    navigate('/cart');
  };

  return (
    <div className="bg-brand-softwhite min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <button onClick={() => navigate(-1)} className="flex items-center text-brand-charcoal/70 hover:text-brand-strawberry transition-colors mb-10 text-sm font-medium tracking-wide group">
          <ArrowLeft size={18} className="mr-2 transform group-hover:-translate-x-1 transition-transform" /> Back to collection
        </button>

        <div className="bg-white rounded-[32px] shadow-boutique border border-white overflow-hidden">
          <div className="flex flex-col lg:flex-row">
            
            {/* Image Gallery */}
            <div className="lg:w-1/2 p-4 lg:p-10 flex flex-col gap-4 bg-brand-softwhite/50">
              <div className="relative aspect-square rounded-[24px] overflow-hidden shadow-sm border border-brand-rose/10 bg-white group">
                <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <button 
                  onClick={() => toggleFavorite(product.id)}
                  className="absolute top-5 right-5 p-3.5 bg-white/90 backdrop-blur-md rounded-full shadow-boutique border border-brand-rose/20 hover:scale-110 transition-transform"
                >
                  <Heart size={22} className={clsx("transition-colors", favorite ? "fill-brand-strawberry text-brand-strawberry" : "text-brand-charcoal/60")} />
                </button>
              </div>
              
              {product.images.length > 1 && (
                <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                  {product.images.map((img, i) => (
                    <div key={i} className="w-24 h-24 flex-shrink-0 rounded-[16px] overflow-hidden border-2 border-transparent hover:border-brand-strawberry cursor-pointer transition-all shadow-sm">
                      <img src={img} alt={`${product.name} angle ${i + 1}`} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Details */}
            <div className="lg:w-1/2 p-8 lg:p-12 flex flex-col">
              
              <div className="mb-8 border-b border-brand-rose/20 pb-8">
                <div className="flex justify-between items-start mb-4">
                  <span className="text-xs font-bold text-brand-strawberry uppercase tracking-[0.2em] bg-brand-blush/50 px-3 py-1 rounded-full">{product.category}</span>
                  <div className="flex items-center text-amber-500 text-sm font-medium bg-amber-50 px-3 py-1 rounded-full">
                    <Star size={14} className="fill-amber-500 mr-1.5" />
                    {product.rating} <span className="text-brand-charcoal/50 ml-1">({product.reviewCount})</span>
                  </div>
                </div>
                
                <h1 className="font-heading font-medium text-4xl lg:text-5xl text-brand-brown mb-3">{product.name}</h1>
                <p className="text-brand-charcoal/40 text-xs tracking-wider uppercase mb-6">Item #: {product.id}</p>
                
                <div className="flex items-baseline gap-4 mb-6">
                  <div className="text-3xl lg:text-4xl font-semibold text-brand-brown">
                    {formatCurrency(product.price)}
                  </div>
                  {product.availability === 'LIMITED' && (
                    <span className="text-brand-strawberry text-sm font-medium">Almost gone!</span>
                  )}
                </div>

                <div className="flex flex-wrap gap-3">
                  <span className={clsx("px-4 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase shadow-sm border", 
                    product.availability === 'READY' ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                    product.availability === 'PRE_ORDER' ? "bg-amber-50 text-amber-700 border-amber-100" :
                    product.availability === 'SOLD_OUT' ? "bg-gray-50 text-gray-700 border-gray-200" :
                    product.availability === 'LIMITED' ? "bg-red-50 text-red-700 border-red-100" :
                    "bg-brand-blush/50 text-brand-strawberry border-brand-rose/30"
                  )}>
                    {product.availability.replace('_', ' ')}
                  </span>
                  
                  <span className="flex items-center text-xs font-medium text-brand-charcoal/70 bg-brand-cream/50 px-4 py-1.5 rounded-full border border-brand-rose/20">
                    <Clock size={14} className="mr-1.5 text-brand-brown/60" />
                    Prep: {product.preparationTime}
                  </span>
                </div>
              </div>

              <div className="mb-10 flex-grow">
                <p className="text-brand-charcoal/80 leading-loose mb-8 text-[15px]">{product.description}</p>
                
                <div className="grid grid-cols-2 gap-6 mb-8 p-6 bg-brand-softwhite/50 rounded-[20px] border border-brand-rose/20">
                  <div>
                    <span className="block text-xs uppercase tracking-wider text-brand-charcoal/50 mb-1 font-semibold">Flavor Profile</span>
                    <span className="font-heading font-medium text-lg text-brand-brown">{product.flavor}</span>
                  </div>
                  <div>
                    <span className="block text-xs uppercase tracking-wider text-brand-charcoal/50 mb-1 font-semibold">Servings</span>
                    <span className="font-heading font-medium text-lg text-brand-brown">{product.servings} slices</span>
                  </div>
                </div>

                {isAvailable && (
                  <div className="space-y-8">
                    {/* Size Selection */}
                    {product.sizes && product.sizes.length > 0 && (
                      <div>
                        <div className="flex justify-between items-end mb-3">
                          <label className="block text-sm font-semibold text-brand-brown uppercase tracking-wider">Select Size</label>
                        </div>
                        <div className="flex flex-wrap gap-3">
                          {product.sizes.map(size => (
                            <button
                              key={size}
                              onClick={() => setSelectedSize(size)}
                              className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all border ${
                                selectedSize === size 
                                  ? 'bg-brand-strawberry text-white border-brand-strawberry shadow-md' 
                                  : 'bg-white text-brand-charcoal border-brand-rose/40 hover:border-brand-strawberry hover:bg-brand-blush/30'
                              }`}
                            >
                              {size}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Cake Message */}
                    {product.isCustomizable && (
                      <div>
                        <div className="flex justify-between items-end mb-3">
                          <label className="block text-sm font-semibold text-brand-brown uppercase tracking-wider">Custom Message</label>
                          <span className="text-xs font-medium text-brand-charcoal/40">{message.length}/30</span>
                        </div>
                        <input
                          type="text"
                          maxLength={30}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="e.g., Happy Birthday Sarah!"
                          className="w-full bg-white border border-brand-rose/40 rounded-[16px] px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-strawberry/40 transition-all placeholder-brand-muted shadow-sm"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Action Area */}
              <div className="pt-8 border-t border-brand-rose/20 mt-auto">
                {isAvailable ? (
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex items-center justify-between border border-brand-rose/40 rounded-full px-5 py-3 w-full sm:w-40 bg-white shadow-sm">
                      <button 
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="text-brand-charcoal hover:text-brand-strawberry transition-colors p-1"
                      >
                        <Minus size={18} />
                      </button>
                      <span className="font-semibold text-brand-brown text-lg">{quantity}</span>
                      <button 
                        onClick={() => setQuantity(quantity + 1)}
                        className="text-brand-charcoal hover:text-brand-strawberry transition-colors p-1"
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                    <button 
                      onClick={handleAddToCart}
                      disabled={isAdding}
                      className="flex-grow bg-brand-strawberry text-white rounded-full py-4 font-semibold hover:bg-brand-berry transition-all shadow-boutique flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      <ShoppingBag size={20} className="group-hover:scale-110 transition-transform" />
                      {isAdding ? 'Adding...' : `Add to Cart — ${formatCurrency(product.price * quantity)}`}
                    </button>
                  </div>
                ) : (
                  <button disabled className="w-full bg-brand-cream/50 border border-brand-rose/20 text-brand-charcoal/40 rounded-full py-4 font-semibold cursor-not-allowed">
                    Currently Unavailable
                  </button>
                )}
              </div>

            </div>
          </div>
        </div>
        
        {/* Additional Info */}
        <div className="mt-16 bg-white rounded-[32px] p-8 lg:p-12 border border-brand-rose/20 shadow-boutique-sm relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-brand-blush/40 rounded-full blur-3xl"></div>
          
          <h3 className="font-heading font-medium text-3xl text-brand-brown mb-10 relative z-10">The Finer Details</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10 relative z-10">
            <div>
              <h4 className="font-heading font-semibold text-lg text-brand-brown mb-4 flex items-center">
                <span className="w-8 h-8 rounded-full bg-brand-blush flex items-center justify-center mr-3 text-brand-strawberry"><Info size={16}/></span> 
                Ingredients
              </h4>
              <p className="text-[15px] text-brand-charcoal/80 leading-loose">
                {product.ingredients.join(', ')}
              </p>
            </div>
            <div>
              <h4 className="font-heading font-semibold text-lg text-brand-brown mb-4 flex items-center">
                <span className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center mr-3 text-red-500"><Info size={16}/></span> 
                Allergens
              </h4>
              <div className="bg-white border border-red-100 p-5 rounded-[20px] shadow-sm">
                <p className="text-[14px] text-red-700/80 leading-relaxed font-medium">
                  Contains: <span className="font-bold">{product.allergens.join(', ')}</span>. 
                  <br/>Please note this product is prepared in a kitchen that handles nuts, dairy, and gluten.
                </p>
              </div>
            </div>
            <div className="md:col-span-2 bg-brand-cream/30 p-8 rounded-[24px] border border-brand-rose/20">
              <h4 className="font-heading font-semibold text-lg text-brand-brown mb-3">Storage & Serving Instructions</h4>
              <p className="text-[15px] text-brand-charcoal/80 leading-loose max-w-4xl">
                For optimal freshness, store in the refrigerator. To experience the perfect texture and flavor profile, 
                we highly recommend removing the cake from the fridge <strong>30-45 minutes before serving</strong> to allow the 
                buttercream and sponge to come to room temperature. Consume within 3 days of pickup/delivery.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default CakeDetails;
