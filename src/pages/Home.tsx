import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Heart, CheckCircle, Truck, ShoppingBag } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { Product } from '../types';
import { getProducts, getCategories } from '../services/productService';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<{name: string, count: number}[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const products = await getProducts();
      setFeaturedProducts(products.slice(0, 4));
      setCategories(await getCategories());
    };
    fetchData();
  }, []);

  return (
    <div className="flex flex-col">
      {/* HERO SECTION */}
      <section className="relative bg-brand-blush/30 overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cream-dust.png')] opacity-40"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32 relative z-10 flex flex-col md:flex-row items-center">
          <div className="md:w-1/2 text-center md:text-left mb-12 md:mb-0 md:pr-12">
            <span className="inline-block py-1 px-3 rounded-full bg-brand-rose/30 text-brand-strawberry text-sm font-semibold tracking-wider uppercase mb-6">
              Handcrafted in Sri Lanka
            </span>
            <h1 className="font-heading font-bold text-4xl md:text-5xl lg:text-6xl text-brand-brown leading-tight mb-6">
              Sweet moments, <br/>beautifully baked.
            </h1>
            <p className="text-lg text-brand-charcoal/80 mb-8 max-w-lg mx-auto md:mx-0">
              Handcrafted cakes made with love for birthdays, celebrations, surprises and every moment worth remembering.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <Link to="/cakes" className="bg-brand-strawberry text-white px-8 py-3 rounded-full font-medium hover:bg-brand-brown transition-colors shadow-lg shadow-brand-strawberry/30 flex items-center justify-center">
                Shop Cakes <ArrowRight size={18} className="ml-2" />
              </Link>
              <Link to="/custom-cake" className="bg-white text-brand-brown border border-brand-rose px-8 py-3 rounded-full font-medium hover:bg-brand-rose/20 transition-colors flex items-center justify-center">
                Order Custom Cake
              </Link>
            </div>
          </div>
          <div className="md:w-1/2 relative">
            <div className="absolute inset-0 bg-brand-rose/20 rounded-full blur-3xl transform scale-90"></div>
            <img 
              src="/images/wedding_cake_1790580287448.jpg" 
              alt="Beautiful elegant cake" 
              className="relative z-10 w-full max-w-md mx-auto rounded-[2rem] shadow-2xl border-4 border-white object-cover aspect-[4/5]"
            />
            
            {/* Floating badge */}
            <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl shadow-xl flex items-center gap-3 z-20 animate-bounce" style={{animationDuration: '3s'}}>
              <div className="bg-amber-100 p-2 rounded-full text-amber-500">
                <Star size={20} className="fill-amber-500" />
              </div>
              <div>
                <p className="text-sm font-bold text-brand-brown">4.9/5</p>
                <p className="text-xs text-brand-charcoal">Customer Reviews</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHY HANSI CAKES */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-brand-blush w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 text-brand-strawberry rotate-3 hover:rotate-0 transition-transform">
                <Heart size={28} />
              </div>
              <h3 className="font-heading font-semibold text-lg text-brand-brown mb-2">Made with Love</h3>
              <p className="text-sm text-brand-charcoal/70">Beautifully handcrafted for your special moments.</p>
            </div>
            <div className="text-center">
              <div className="bg-brand-blush w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 text-brand-strawberry -rotate-3 hover:rotate-0 transition-transform">
                <CheckCircle size={28} />
              </div>
              <h3 className="font-heading font-semibold text-lg text-brand-brown mb-2">Freshly Baked</h3>
              <p className="text-sm text-brand-charcoal/70">Always fresh, using premium ingredients.</p>
            </div>
            <div className="text-center">
              <div className="bg-brand-blush w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 text-brand-strawberry rotate-3 hover:rotate-0 transition-transform">
                <Truck size={28} />
              </div>
              <h3 className="font-heading font-semibold text-lg text-brand-brown mb-2">Reliable Delivery</h3>
              <p className="text-sm text-brand-charcoal/70">Safe and timely delivery to your doorstep.</p>
            </div>
            <div className="text-center">
              <div className="bg-brand-blush w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 text-brand-strawberry -rotate-3 hover:rotate-0 transition-transform">
                <ShoppingBag size={28} />
              </div>
              <h3 className="font-heading font-semibold text-lg text-brand-brown mb-2">Easy Ordering</h3>
              <p className="text-sm text-brand-charcoal/70">Simple online checkout and tracking.</p>
            </div>
          </div>
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="py-20 bg-brand-softwhite">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-10">
            <div>
              <span className="text-brand-strawberry text-sm font-semibold tracking-wider uppercase mb-2 block">Our Favorites</span>
              <h2 className="font-heading font-bold text-3xl md:text-4xl text-brand-brown">Best Sellers</h2>
            </div>
            <Link to="/cakes" className="hidden sm:flex items-center text-brand-strawberry hover:text-brand-brown font-medium transition-colors">
              View All <ArrowRight size={16} className="ml-1" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          
          <div className="mt-10 text-center sm:hidden">
            <Link to="/cakes" className="inline-flex items-center text-brand-strawberry hover:text-brand-brown font-medium transition-colors">
              View All Cakes <ArrowRight size={16} className="ml-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* CUSTOM CAKE SECTION */}
      <section className="py-20 relative overflow-hidden bg-brand-brown text-white">
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/food.png')]"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col md:flex-row items-center">
          <div className="md:w-1/2 mb-10 md:mb-0 md:pr-10">
            <h2 className="font-heading font-bold text-3xl md:text-4xl mb-6 text-brand-cream">
              Have Something Special in Mind?
            </h2>
            <p className="text-brand-cream/80 text-lg mb-8 max-w-md">
              Tell us what you're imagining and we'll help bring it to life. Perfect for unique birthdays, weddings, or corporate events.
            </p>
            <Link to="/custom-cake" className="inline-block bg-brand-cream text-brand-brown px-8 py-3 rounded-full font-medium hover:bg-white transition-colors">
              Request a Custom Cake
            </Link>
          </div>
          <div className="md:w-1/2 flex justify-center">
            <div className="relative w-72 h-72 rounded-full border-2 border-brand-cream/20 flex items-center justify-center p-4">
              <div className="absolute inset-0 border-2 border-dashed border-brand-cream/40 rounded-full animate-[spin_20s_linear_infinite]"></div>
              <img src="/images/bento_cake_1790580260808.jpg" alt="Custom cake" className="w-full h-full object-cover rounded-full shadow-2xl" />
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-20 bg-brand-softwhite">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-brand-strawberry text-sm font-semibold tracking-wider uppercase mb-2 block">Simple Process</span>
          <h2 className="font-heading font-bold text-3xl md:text-4xl text-brand-brown mb-16">How It Works</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="relative">
              <div className="w-12 h-12 rounded-full bg-brand-blush text-brand-strawberry flex items-center justify-center text-xl font-bold mx-auto mb-4 relative z-10">1</div>
              <div className="hidden md:block absolute top-6 left-1/2 w-full h-0.5 bg-brand-rose/30"></div>
              <h3 className="font-heading font-semibold text-lg text-brand-brown mb-2">Choose Your Cake</h3>
              <p className="text-sm text-brand-charcoal/70">Browse our collection or request a custom design.</p>
            </div>
            <div className="relative">
              <div className="w-12 h-12 rounded-full bg-brand-blush text-brand-strawberry flex items-center justify-center text-xl font-bold mx-auto mb-4 relative z-10">2</div>
              <div className="hidden md:block absolute top-6 left-1/2 w-full h-0.5 bg-brand-rose/30"></div>
              <h3 className="font-heading font-semibold text-lg text-brand-brown mb-2">Select Delivery</h3>
              <p className="text-sm text-brand-charcoal/70">Provide your location for delivery calculation.</p>
            </div>
            <div className="relative">
              <div className="w-12 h-12 rounded-full bg-brand-blush text-brand-strawberry flex items-center justify-center text-xl font-bold mx-auto mb-4 relative z-10">3</div>
              <div className="hidden md:block absolute top-6 left-1/2 w-full h-0.5 bg-brand-rose/30"></div>
              <h3 className="font-heading font-semibold text-lg text-brand-brown mb-2">Choose Payment</h3>
              <p className="text-sm text-brand-charcoal/70">Pay online or cash on delivery (within 15km).</p>
            </div>
            <div className="relative">
              <div className="w-12 h-12 rounded-full bg-brand-blush text-brand-strawberry flex items-center justify-center text-xl font-bold mx-auto mb-4 relative z-10">4</div>
              <h3 className="font-heading font-semibold text-lg text-brand-brown mb-2">Enjoy Your Cake</h3>
              <p className="text-sm text-brand-charcoal/70">Savor your sweet moment with Hansi Cakes!</p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Home;
