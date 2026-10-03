import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Heart, Sparkles, Clock, ShieldCheck, Gift, MessageCircle, ChevronRight, Check } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { Product } from '../types';
import { getProducts, getCategories } from '../services/productService';

const Home = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const allProducts = await getProducts();
      setProducts(allProducts);
      setIsLoading(false);
    };
    fetchData();
  }, []);

  // Filtered products for curated section
  const filteredProducts = activeCategory === 'All' 
    ? products.slice(0, 6) 
    : products.filter(p => p.category.toLowerCase().includes(activeCategory.toLowerCase())).slice(0, 6);

  const filterTabs = [
    { label: 'All Bakes', key: 'All' },
    { label: 'Bento & Petite', key: 'Bento' },
    { label: 'Celebration & Birthday', key: 'Birthday' },
    { label: 'Chocolate Romance', key: 'Chocolate' },
  ];

  return (
    <div className="flex flex-col bg-brand-softwhite">
      
      {/* 1. ARTISAN HERO SECTION */}
      <section className="relative overflow-hidden pt-6 pb-20 lg:pt-12 lg:pb-28">
        {/* Soft Warm Atmospheric Glows */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-blush/60 rounded-full blur-3xl -z-10 pointer-events-none transform translate-x-1/3 -translate-y-1/4"></div>
        <div className="absolute bottom-0 left-0 w-[450px] h-[450px] bg-brand-cream/80 rounded-full blur-3xl -z-10 pointer-events-none transform -translate-x-1/4 translate-y-1/4"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Column: Brand Story & Call to Action */}
            <div className="lg:col-span-7 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-blush border border-brand-rose/40 text-brand-strawberry text-xs font-medium tracking-wide mb-6">
                <Sparkles size={13} className="text-brand-strawberry" />
                <span>Handcrafted Daily in Colombo</span>
              </div>
              
              <h1 className="font-heading font-normal text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.15] text-brand-brown mb-6">
                Delicate cakes crafted for life’s <span className="italic font-serif text-brand-strawberry">sweetest</span> celebrations.
              </h1>
              
              <p className="text-base sm:text-lg text-brand-charcoal/80 mb-8 max-w-xl mx-auto lg:mx-0 font-normal leading-relaxed">
                From whimsical pastel bento boxes to bespoke multi-tiered wedding confections. Each cake is baked fresh to order with 100% pure butter, Belgian chocolate, and genuine passion.
              </p>
              
              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-3.5 justify-center lg:justify-start items-center mb-10">
                <Link 
                  to="/cakes" 
                  className="w-full sm:w-auto bg-brand-strawberry text-white px-8 py-3.5 rounded-full text-sm font-semibold hover:bg-brand-berry transition-all duration-200 shadow-boutique hover:shadow-boutique-hover flex items-center justify-center gap-2"
                >
                  <span>Explore Cake Menu</span>
                  <ArrowRight size={16} />
                </Link>
                <Link 
                  to="/custom-cake" 
                  className="w-full sm:w-auto bg-white text-brand-brown hover:text-brand-strawberry border border-brand-rose/60 hover:border-brand-strawberry px-7 py-3.5 rounded-full text-sm font-medium transition-all duration-200 hover:bg-brand-blush/40 flex items-center justify-center"
                >
                  Custom Cake Studio
                </Link>
              </div>

              {/* Artisan Quality Highlights */}
              <div className="pt-6 border-t border-brand-rose/25 grid grid-cols-3 gap-4 max-w-lg mx-auto lg:mx-0 text-left">
                <div>
                  <span className="block font-heading font-bold text-xl sm:text-2xl text-brand-brown">100%</span>
                  <span className="text-[11px] sm:text-xs text-brand-muted leading-tight block">Pure Dairy Butter & Fresh Berries</span>
                </div>
                <div>
                  <span className="block font-heading font-bold text-xl sm:text-2xl text-brand-brown">Same-Day</span>
                  <span className="text-[11px] sm:text-xs text-brand-muted leading-tight block">Fresh Prep & Safe Chilled Transit</span>
                </div>
                <div>
                  <span className="block font-heading font-bold text-xl sm:text-2xl text-brand-brown">1,200+</span>
                  <span className="text-[11px] sm:text-xs text-brand-muted leading-tight block">Celebrations Made Memorable</span>
                </div>
              </div>
            </div>

            {/* Right Column: Layered Editorial Showcase */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                
                {/* Main Hero Cake Image */}
                <div className="relative rounded-[28px] overflow-hidden shadow-boutique border-4 border-white bg-brand-petal aspect-[4/5]">
                  <img 
                    src="/images/strawberry_dream_cake_1790580134016.jpg" 
                    alt="Signature Strawberry Dream Cake by Hansi Cakes" 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"></div>
                  
                  {/* Subtle photo caption */}
                  <div className="absolute bottom-4 left-5 right-5 text-white">
                    <span className="text-[11px] uppercase tracking-wider text-white/90 font-medium block">Signature Creation</span>
                    <p className="font-heading font-semibold text-lg text-white">Strawberry Dream Classic</p>
                  </div>
                </div>

                {/* Overlapping Petite Bento Card */}
                <div className="hidden sm:flex absolute -bottom-6 -left-8 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-boutique border border-brand-rose/30 items-center gap-3.5 max-w-[240px]">
                  <img 
                    src="/images/bento_cake_1790580260808.jpg" 
                    alt="Petite Bento Cake" 
                    className="w-14 h-14 rounded-xl object-cover border border-brand-rose/20"
                  />
                  <div>
                    <span className="text-[10px] uppercase font-bold text-brand-strawberry tracking-wider block">Petite Box</span>
                    <p className="text-xs font-semibold text-brand-brown">Pastel Love Bento</p>
                    <p className="text-[11px] text-brand-muted">LKR 1,800 · Serves 2</p>
                  </div>
                </div>

                {/* Handcrafted Bakery Seal */}
                <div className="absolute -top-4 -right-4 bg-brand-cream border-2 border-brand-rose/50 text-brand-brown rounded-full w-24 h-24 p-2 flex flex-col items-center justify-center text-center shadow-boutique rotate-6 hover:rotate-0 transition-transform">
                  <span className="text-[9px] uppercase tracking-widest text-brand-strawberry font-bold">HANSI</span>
                  <span className="font-script text-lg text-brand-brown -my-0.5">Bakery</span>
                  <span className="text-[8px] text-brand-muted uppercase">Colombo</span>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. THE BAKERY PROMISE & ETHOS RIBBON */}
      <section className="bg-white border-y border-brand-rose/20 py-8 shadow-boutique-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8">
            
            <div className="flex items-center space-x-3.5">
              <div className="w-11 h-11 rounded-full bg-brand-blush text-brand-strawberry flex items-center justify-center flex-shrink-0 border border-brand-rose/40">
                <Heart size={20} />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-brand-brown">100% Pure Butter</h4>
                <p className="text-xs text-brand-muted mt-0.5">No margarine or shortcuts</p>
              </div>
            </div>

            <div className="flex items-center space-x-3.5">
              <div className="w-11 h-11 rounded-full bg-brand-blush text-brand-strawberry flex items-center justify-center flex-shrink-0 border border-brand-rose/40">
                <Clock size={20} />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-brand-brown">Baked on Order</h4>
                <p className="text-xs text-brand-muted mt-0.5">Always freshly whipped</p>
              </div>
            </div>

            <div className="flex items-center space-x-3.5">
              <div className="w-11 h-11 rounded-full bg-brand-blush text-brand-strawberry flex items-center justify-center flex-shrink-0 border border-brand-rose/40">
                <ShieldCheck size={20} />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-brand-brown">Chilled Courier</h4>
                <p className="text-xs text-brand-muted mt-0.5">Safe delivery in Colombo</p>
              </div>
            </div>

            <div className="flex items-center space-x-3.5">
              <div className="w-11 h-11 rounded-full bg-brand-blush text-brand-strawberry flex items-center justify-center flex-shrink-0 border border-brand-rose/40">
                <Gift size={20} />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-brand-brown">Gift Ready Box</h4>
                <p className="text-xs text-brand-muted mt-0.5">Tied with satin ribbon</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. CURATED CAKE COLLECTION WITH TABS */}
      <section className="py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row justify-between items-center md:items-end mb-12 gap-6">
            <div className="text-center md:text-left">
              <span className="font-script text-2xl text-brand-strawberry block -mb-1">Sweet selections</span>
              <h2 className="font-heading font-medium text-3xl sm:text-4xl text-brand-brown">
                Curated Celebration Cakes
              </h2>
              <p className="text-sm text-brand-muted mt-2 max-w-md">
                Bespoke recipes baked with premium fruits, natural vanilla bean, and handcrafted decorations.
              </p>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap justify-center gap-2 p-1.5 bg-white rounded-full border border-brand-rose/30 shadow-boutique-sm">
              {filterTabs.map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveCategory(tab.key)}
                  className={`px-4 py-2 rounded-full text-xs font-medium transition-all duration-200 ${
                    activeCategory === tab.key
                      ? 'bg-brand-strawberry text-white shadow-xs font-semibold'
                      : 'text-brand-charcoal hover:text-brand-strawberry hover:bg-brand-blush/60'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Product Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white rounded-[22px] h-96 animate-pulse border border-brand-rose/20"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* Bottom View All Link */}
          <div className="mt-14 text-center">
            <Link 
              to="/cakes" 
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-white text-brand-brown hover:text-brand-strawberry border border-brand-rose/60 hover:border-brand-strawberry transition-all duration-200 text-sm font-semibold shadow-boutique hover:shadow-boutique-hover"
            >
              <span>View All Cakes & Pastries</span>
              <ArrowRight size={16} />
            </Link>
          </div>

        </div>
      </section>

      {/* 4. THE BESPOKE CAKE STUDIO (Custom Cake Feature) */}
      <section className="py-20 bg-brand-cream/60 border-y border-brand-rose/20 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-[32px] border border-brand-rose/30 shadow-boutique overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
              
              {/* Studio Left Story */}
              <div className="lg:col-span-7 p-8 sm:p-12 lg:p-16">
                <span className="font-script text-2xl text-brand-strawberry block mb-1">Your imagination, our whisk</span>
                <h2 className="font-heading font-medium text-3xl sm:text-4xl text-brand-brown mb-6 leading-tight">
                  The Bespoke Cake Studio
                </h2>
                
                <p className="text-brand-charcoal/80 text-sm sm:text-base leading-relaxed mb-6 font-normal">
                  Whether you're planning a romantic pastel wedding, a milestone birthday, or an intimate baby shower, we collaborate with you to create a one-of-a-kind centerpiece that tastes as breathtaking as it looks.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 text-xs text-brand-charcoal">
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-brand-blush text-brand-strawberry flex items-center justify-center flex-shrink-0 text-[10px] font-bold">✓</span>
                    <span>Palette & Theme color matching</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-brand-blush text-brand-strawberry flex items-center justify-center flex-shrink-0 text-[10px] font-bold">✓</span>
                    <span>Custom sugar florals & edible pearls</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-brand-blush text-brand-strawberry flex items-center justify-center flex-shrink-0 text-[10px] font-bold">✓</span>
                    <span>Multi-tiered celebration architectures</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-brand-blush text-brand-strawberry flex items-center justify-center flex-shrink-0 text-[10px] font-bold">✓</span>
                    <span>Personalized edible calligraphy message</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <Link 
                    to="/custom-cake" 
                    className="bg-brand-strawberry text-white px-7 py-3.5 rounded-full text-xs sm:text-sm font-semibold hover:bg-brand-berry transition-colors shadow-boutique text-center"
                  >
                    Start a Custom Order Request
                  </Link>
                  <a 
                    href="https://wa.me/94771234567?text=Hi%20Hansi,%20I'd%20like%20to%20discuss%20a%20custom%20cake!" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-brand-rose/60 text-brand-brown hover:text-brand-strawberry hover:bg-brand-blush/40 text-xs sm:text-sm font-medium transition-colors"
                  >
                    <MessageCircle size={16} className="text-[#25D366]" />
                    <span>WhatsApp Cake Sketch</span>
                  </a>
                </div>
              </div>

              {/* Studio Right Visual Vignette */}
              <div className="lg:col-span-5 p-8 lg:p-12 bg-brand-petal/50 flex justify-center">
                <div className="relative max-w-sm w-full">
                  <div className="rounded-[24px] overflow-hidden shadow-boutique border-4 border-white aspect-[3/4] bg-white">
                    <img 
                      src="/images/wedding_cake_1790580287448.jpg" 
                      alt="Bespoke wedding cake with fresh florals" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  {/* Floating Note */}
                  <div className="absolute -bottom-4 -right-2 bg-white/95 backdrop-blur-sm p-4 rounded-2xl shadow-boutique border border-brand-rose/30 max-w-[210px]">
                    <p className="font-script text-lg text-brand-strawberry leading-tight">"Baked with pure love for Shenali's special day"</p>
                    <span className="text-[10px] text-brand-muted block mt-1 uppercase tracking-wider">— 3-Tier Raspberry Velvet</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* 5. HOW YOUR SWEET BOX IS CRAFTED & DELIVERED */}
      <section className="py-20 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          <span className="font-script text-2xl text-brand-strawberry block -mb-1">Thoughtful care in every step</span>
          <h2 className="font-heading font-medium text-3xl sm:text-4xl text-brand-brown mb-4">
            How Your Cake Arrives
          </h2>
          <p className="text-sm text-brand-muted max-w-md mx-auto mb-16">
            From our artisan kitchen to your doorstep in Colombo, each cake is handled with supreme care.
          </p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            
            {/* Step 1 */}
            <div className="relative text-left p-6 rounded-2xl bg-brand-softwhite border border-brand-rose/20">
              <span className="font-heading font-bold text-3xl text-brand-rose/60 mb-2 block">01</span>
              <h3 className="font-heading font-semibold text-lg text-brand-brown mb-2">Choose Your Confection</h3>
              <p className="text-xs text-brand-charcoal/75 leading-relaxed">
                Select from our signature bakes, cupcakes, or send us your custom dream design.
              </p>
            </div>

            {/* Step 2 */}
            <div className="relative text-left p-6 rounded-2xl bg-brand-softwhite border border-brand-rose/20">
              <span className="font-heading font-bold text-3xl text-brand-rose/60 mb-2 block">02</span>
              <h3 className="font-heading font-semibold text-lg text-brand-brown mb-2">Add Your Personal Touch</h3>
              <p className="text-xs text-brand-charcoal/75 leading-relaxed">
                Customize size, select flavor profiles, and provide your hand-piped greeting message.
              </p>
            </div>

            {/* Step 3 */}
            <div className="relative text-left p-6 rounded-2xl bg-brand-softwhite border border-brand-rose/20">
              <span className="font-heading font-bold text-3xl text-brand-rose/60 mb-2 block">03</span>
              <h3 className="font-heading font-semibold text-lg text-brand-brown mb-2">Baked Fresh to Order</h3>
              <p className="text-xs text-brand-charcoal/75 leading-relaxed">
                Prepared on the morning of your event with pure dairy butter and natural ingredients.
              </p>
            </div>

            {/* Step 4 */}
            <div className="relative text-left p-6 rounded-2xl bg-brand-softwhite border border-brand-rose/20">
              <span className="font-heading font-bold text-3xl text-brand-rose/60 mb-2 block">04</span>
              <h3 className="font-heading font-semibold text-lg text-brand-brown mb-2">Safe Chilled Delivery</h3>
              <p className="text-xs text-brand-charcoal/75 leading-relaxed">
                Hand-delivered in our signature ribboned gift box, chilled and ready to impress your guests.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* 6. SWEET CELEBRATION REVIEWS (Customer Love) */}
      <section className="py-20 bg-brand-softwhite border-t border-brand-rose/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-xl mx-auto mb-16">
            <span className="font-script text-2xl text-brand-strawberry block -mb-1">Kind words from sweet souls</span>
            <h2 className="font-heading font-medium text-3xl sm:text-4xl text-brand-brown">
              Celebration Love Notes
            </h2>
            <p className="text-xs sm:text-sm text-brand-muted mt-2">
              Every smile, candle blown, and celebratory moment is why we bake with our whole heart.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            
            <div className="bg-white p-7 rounded-[22px] border border-brand-rose/30 shadow-boutique flex flex-col justify-between">
              <div>
                <div className="flex text-amber-400 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={15} className="fill-amber-400" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-brand-charcoal leading-relaxed italic mb-4">
                  "The strawberry dream cake made my sister’s 21st birthday unforgettable. It wasn't overly sugary like other bakeries—just soft, ethereal, and bursting with real fresh strawberries!"
                </p>
              </div>
              <div className="pt-4 border-t border-brand-blush">
                <p className="font-heading font-semibold text-sm text-brand-brown">Amanda Karunaratne</p>
                <p className="text-[11px] text-brand-muted">Colombo 07 · Birthday Celebration</p>
              </div>
            </div>

            <div className="bg-white p-7 rounded-[22px] border border-brand-rose/30 shadow-boutique flex flex-col justify-between">
              <div>
                <div className="flex text-amber-400 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={15} className="fill-amber-400" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-brand-charcoal leading-relaxed italic mb-4">
                  "Our pastel bento cake arrived in the cutest keepsake box with a tiny pink candle. My partner was absolutely stunned. Hansi’s attention to detail is unmatched in Sri Lanka."
                </p>
              </div>
              <div className="pt-4 border-t border-brand-blush">
                <p className="font-heading font-semibold text-sm text-brand-brown">Dinuka & Rashmi</p>
                <p className="text-[11px] text-brand-muted">Rajagiriya · 1st Anniversary</p>
              </div>
            </div>

            <div className="bg-white p-7 rounded-[22px] border border-brand-rose/30 shadow-boutique flex flex-col justify-between">
              <div>
                <div className="flex text-amber-400 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={15} className="fill-amber-400" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-brand-charcoal leading-relaxed italic mb-4">
                  "Hansi designed our two-tier wedding cake. Guests were raving all evening about how moist the chocolate truffle was. Reliable, on time, and breathtakingly elegant."
                </p>
              </div>
              <div className="pt-4 border-t border-brand-blush">
                <p className="font-heading font-semibold text-sm text-brand-brown">Shenali Thebuwana</p>
                <p className="text-[11px] text-brand-muted">Mount Lavinia · Wedding Reception</p>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 7. INSTAGRAM / COMMUNITY VIGNETTES */}
      <section className="py-16 bg-white border-t border-brand-rose/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
            <div>
              <span className="font-script text-xl text-brand-strawberry">@hansicakes</span>
              <h3 className="font-heading font-medium text-2xl text-brand-brown">Follow our baking journey</h3>
            </div>
            <a 
              href="https://instagram.com" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-xs font-semibold text-brand-strawberry hover:text-brand-berry flex items-center gap-1.5"
            >
              <span>Join our Instagram family</span>
              <ArrowRight size={14} />
            </a>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="relative aspect-square rounded-2xl overflow-hidden group">
              <img src="/images/bento_cake_1790580260808.jpg" alt="Bento cake detail" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-brand-strawberry/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                <Heart size={24} className="fill-white" />
              </div>
            </div>
            <div className="relative aspect-square rounded-2xl overflow-hidden group">
              <img src="/images/strawberry_dream_cake_1790580134016.jpg" alt="Fresh strawberry dream cake" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-brand-strawberry/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                <Heart size={24} className="fill-white" />
              </div>
            </div>
            <div className="relative aspect-square rounded-2xl overflow-hidden group">
              <img src="/images/chocolate_truffle_cake_1790580187766.jpg" alt="Decadent chocolate truffle cake" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-brand-strawberry/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                <Heart size={24} className="fill-white" />
              </div>
            </div>
            <div className="relative aspect-square rounded-2xl overflow-hidden group">
              <img src="/images/wedding_cake_1790580287448.jpg" alt="Wedding floral cake" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-brand-strawberry/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                <Heart size={24} className="fill-white" />
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Home;
