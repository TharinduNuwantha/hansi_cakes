import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getProductBySlug } from '../services/productService';
import { Product } from '../types';
import { formatCurrency } from '../utils/formatters';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { ArrowLeft, Heart, Info, Minus, Plus, ShoppingBag, Star, Clock } from 'lucide-react';
import clsx from 'clsx';

const CakeDetails = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('');
  const [message, setMessage] = useState('');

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
        <div className="w-12 h-12 border-4 border-brand-rose border-t-brand-strawberry rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-brand-softwhite p-4 text-center">
        <h2 className="font-heading font-bold text-3xl text-brand-brown mb-4">Cake Not Found</h2>
        <p className="text-brand-charcoal mb-8">We couldn't find the sweet treat you're looking for.</p>
        <Link to="/cakes" className="bg-brand-strawberry text-white px-6 py-3 rounded-full hover:bg-brand-brown transition-colors">
          Browse All Cakes
        </Link>
      </div>
    );
  }

  const favorite = isFavorite(product.id);
  const isAvailable = product.availability === 'AVAILABLE' || product.availability === 'READY' || product.availability === 'PRE_ORDER' || product.availability === 'LIMITED';

  const handleAddToCart = () => {
    addToCart(product, quantity, selectedSize, message);
    alert('Added to your sweet box!');
  };

  return (
    <div className="bg-brand-softwhite min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <button onClick={() => navigate(-1)} className="flex items-center text-brand-charcoal hover:text-brand-strawberry transition-colors mb-8 text-sm font-medium">
          <ArrowLeft size={16} className="mr-2" /> Back
        </button>

        <div className="bg-white rounded-3xl shadow-sm border border-brand-rose/20 overflow-hidden">
          <div className="flex flex-col md:flex-row">
            
            {/* Image Gallery */}
            <div className="md:w-1/2 p-4 md:p-8 flex flex-col gap-4">
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-brand-softwhite">
                <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                <button 
                  onClick={() => toggleFavorite(product.id)}
                  className="absolute top-4 right-4 p-3 bg-white/90 backdrop-blur-sm rounded-full shadow-sm hover:scale-110 transition-transform"
                >
                  <Heart size={20} className={clsx("transition-colors", favorite ? "fill-brand-strawberry text-brand-strawberry" : "text-brand-charcoal")} />
                </button>
              </div>
              {product.images.length > 1 && (
                <div className="flex gap-4">
                  {product.images.map((img, i) => (
                    <div key={i} className="w-20 h-20 rounded-xl overflow-hidden border-2 border-transparent hover:border-brand-strawberry cursor-pointer transition-colors">
                      <img src={img} alt={`\${product.name} \${i}`} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Details */}
            <div className="md:w-1/2 p-6 md:p-10 border-l border-brand-rose/10 flex flex-col">
              
              <div className="mb-6 border-b border-brand-rose/20 pb-6">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-sm font-medium text-brand-strawberry uppercase tracking-wider">{product.category}</span>
                  <div className="flex items-center text-amber-500 text-sm font-medium">
                    <Star size={16} className="fill-amber-500 mr-1" />
                    {product.rating} <span className="text-brand-charcoal/50 ml-1">({product.reviewCount} reviews)</span>
                  </div>
                </div>
                
                <h1 className="font-heading font-bold text-3xl md:text-4xl text-brand-brown mb-2">{product.name}</h1>
                <p className="text-brand-charcoal/50 text-sm mb-4">Item #: {product.id}</p>
                
                <div className="text-3xl font-semibold text-brand-brown mb-4">
                  {formatCurrency(product.price)}
                </div>

                <div className="flex flex-wrap gap-3">
                  <span className={clsx("px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase shadow-sm", 
                    product.availability === 'READY' ? "bg-emerald-100 text-emerald-700" :
                    product.availability === 'PRE_ORDER' ? "bg-amber-100 text-amber-700" :
                    product.availability === 'SOLD_OUT' ? "bg-gray-100 text-gray-700" :
                    product.availability === 'LIMITED' ? "bg-red-100 text-red-700" :
                    "bg-brand-blush text-brand-strawberry"
                  )}>
                    {product.availability.replace('_', ' ')}
                  </span>
                  
                  <span className="flex items-center text-xs text-brand-charcoal/70 bg-gray-50 px-3 py-1 rounded-full border border-gray-100">
                    <Clock size={14} className="mr-1.5 text-brand-strawberry" />
                    Prep: {product.preparationTime}
                  </span>
                </div>
              </div>

              <div className="mb-8 flex-grow">
                <p className="text-brand-charcoal leading-relaxed mb-6">{product.description}</p>
                
                <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                  <div>
                    <span className="block text-brand-charcoal/60 mb-1">Flavor</span>
                    <span className="font-medium text-brand-brown">{product.flavor}</span>
                  </div>
                  <div>
                    <span className="block text-brand-charcoal/60 mb-1">Servings</span>
                    <span className="font-medium text-brand-brown">{product.servings}</span>
                  </div>
                </div>

                {isAvailable && (
                  <div className="space-y-6">
                    {/* Size Selection */}
                    {product.sizes && product.sizes.length > 0 && (
                      <div>
                        <label className="block text-sm font-medium text-brand-brown mb-3">Select Size</label>
                        <div className="flex flex-wrap gap-3">
                          {product.sizes.map(size => (
                            <button
                              key={size}
                              onClick={() => setSelectedSize(size)}
                              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border \${
                                selectedSize === size 
                                  ? 'bg-brand-strawberry text-white border-brand-strawberry shadow-md' 
                                  : 'bg-white text-brand-charcoal border-brand-rose/40 hover:border-brand-strawberry'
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
                        <div className="flex justify-between mb-2">
                          <label className="block text-sm font-medium text-brand-brown">Message on Cake</label>
                          <span className="text-xs text-brand-charcoal/50">{message.length}/30</span>
                        </div>
                        <input
                          type="text"
                          maxLength={30}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="e.g., Happy Birthday Sarah!"
                          className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-strawberry/50"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Action Area */}
              <div className="pt-6 border-t border-brand-rose/20 mt-auto">
                {isAvailable ? (
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex items-center justify-between border border-brand-rose/40 rounded-full px-4 py-2 w-full sm:w-32 bg-white">
                      <button 
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="text-brand-charcoal hover:text-brand-strawberry transition-colors p-1"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="font-semibold text-brand-brown">{quantity}</span>
                      <button 
                        onClick={() => setQuantity(quantity + 1)}
                        className="text-brand-charcoal hover:text-brand-strawberry transition-colors p-1"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                    <button 
                      onClick={handleAddToCart}
                      className="flex-grow bg-brand-strawberry text-white rounded-full py-3.5 font-semibold hover:bg-brand-brown transition-all shadow-lg shadow-brand-strawberry/20 flex items-center justify-center gap-2"
                    >
                      <ShoppingBag size={18} />
                      Add to Cart - {formatCurrency(product.price * quantity)}
                    </button>
                  </div>
                ) : (
                  <button disabled className="w-full bg-gray-200 text-gray-500 rounded-full py-4 font-semibold cursor-not-allowed">
                    Currently Unavailable
                  </button>
                )}
              </div>

            </div>
          </div>
        </div>
        
        {/* Additional Info Accordion style area - simplified for demo */}
        <div className="mt-12 bg-white rounded-3xl p-8 border border-brand-rose/20 shadow-sm">
          <h3 className="font-heading font-semibold text-2xl text-brand-brown mb-6">Product Details</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h4 className="font-medium text-brand-brown mb-3 flex items-center"><Info size={16} className="mr-2 text-brand-strawberry"/> Ingredients</h4>
              <p className="text-sm text-brand-charcoal/80 leading-relaxed">
                {product.ingredients.join(', ')}
              </p>
            </div>
            <div>
              <h4 className="font-medium text-brand-brown mb-3 flex items-center"><Info size={16} className="mr-2 text-brand-strawberry"/> Allergens</h4>
              <p className="text-sm text-red-600 bg-red-50 p-3 rounded-xl border border-red-100">
                Contains: {product.allergens.join(', ')}. Prepared in a kitchen that handles nuts.
              </p>
            </div>
            <div className="md:col-span-2 bg-brand-softwhite p-5 rounded-2xl">
              <h4 className="font-medium text-brand-brown mb-2">Storage Instructions</h4>
              <p className="text-sm text-brand-charcoal/80">Store in the refrigerator. For the best taste and texture, remove from the fridge 30-45 minutes before serving to come to room temperature. Consume within 3 days.</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default CakeDetails;
