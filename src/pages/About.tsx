import React from 'react';
import { Heart, Star, Sparkles, ChefHat, Leaf, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

const About = () => {
  return (
    <div className="bg-brand-softwhite min-h-screen">
      
      {/* 1. Hero Section */}
      <section className="relative pt-20 pb-24 overflow-hidden border-b border-brand-rose/20">
        <div className="absolute inset-0 bg-brand-blush/30"></div>
        {/* Subtle decorative blob */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand-cream/80 rounded-full blur-3xl opacity-60"></div>
        <div className="absolute top-1/2 left-0 w-72 h-72 bg-brand-rose/20 rounded-full blur-3xl opacity-50 -translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center pt-8">
          <span className="font-script text-2xl md:text-3xl text-brand-strawberry mb-2 block">Our sweet journey</span>
          <h1 className="font-heading font-normal text-4xl sm:text-5xl lg:text-6xl text-brand-brown mb-6">
            Baking memories, <span className="italic font-serif text-brand-strawberry">one slice</span> at a time.
          </h1>
          <p className="text-sm sm:text-base text-brand-charcoal/80 leading-relaxed max-w-2xl mx-auto">
            Hansi Cakes began with a simple belief: that a cake isn't just dessert. It's a centerpiece of joy, a symbol of love, and a memory in the making. What started as a tiny home oven operation has blossomed into Colombo's most beloved artisan patisserie.
          </p>
        </div>
      </section>

      {/* 2. Our Philosophy & Ingredients */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            
            {/* Image Collage */}
            <div className="relative">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-4 mt-8">
                  <img src="/images/bento_cake_1790580260808.jpg" alt="Decorating process" className="rounded-[24px] shadow-boutique border-4 border-white w-full object-cover aspect-[4/5]" />
                </div>
                <div className="flex flex-col gap-4">
                  <img src="/images/strawberry_dream_cake_1790580134016.jpg" alt="Fresh ingredients" className="rounded-[24px] shadow-boutique border-4 border-white w-full object-cover aspect-[4/5]" />
                  <div className="bg-brand-cream rounded-[24px] p-6 shadow-boutique-sm border border-brand-rose/30 flex flex-col items-center justify-center text-center aspect-[4/3]">
                    <Sparkles size={24} className="text-brand-gold mb-2" />
                    <span className="font-heading font-medium text-brand-brown text-lg">100% Handcrafted</span>
                    <span className="text-[10px] uppercase tracking-wider text-brand-muted mt-1">Every Single Day</span>
                  </div>
                </div>
              </div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-sm p-4 rounded-full shadow-boutique border border-brand-rose/40 hidden sm:block">
                <Heart size={32} className="text-brand-strawberry fill-brand-strawberry/20" />
              </div>
            </div>

            {/* Text Content */}
            <div className="lg:pr-8">
              <h2 className="font-heading font-medium text-3xl sm:text-4xl text-brand-brown mb-6">The Artisan Difference</h2>
              <div className="space-y-8">
                
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-brand-blush border border-brand-rose/40 flex items-center justify-center text-brand-strawberry flex-shrink-0">
                    <Leaf size={22} />
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold text-xl text-brand-brown mb-2">Uncompromising Ingredients</h3>
                    <p className="text-sm text-brand-charcoal/80 leading-relaxed">
                      We strictly say no to margarine, artificial preservatives, and boxed mixes. Every sponge is folded with pure dairy butter, free-range eggs, real vanilla bean pods, and premium Belgian chocolate.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-brand-blush border border-brand-rose/40 flex items-center justify-center text-brand-strawberry flex-shrink-0">
                    <ChefHat size={22} />
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold text-xl text-brand-brown mb-2">Piped by Hand</h3>
                    <p className="text-sm text-brand-charcoal/80 leading-relaxed">
                      Our signature silky Swiss meringue buttercream is colored naturally where possible, and every floral detail, vintage ruffle, and delicate pearl is placed painstakingly by hand.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-brand-blush border border-brand-rose/40 flex items-center justify-center text-brand-strawberry flex-shrink-0">
                    <Clock size={22} />
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold text-xl text-brand-brown mb-2">Baked on Order</h3>
                    <p className="text-sm text-brand-charcoal/80 leading-relaxed">
                      Your cake does not sit in a display case for days. We schedule our ovens so that your cake is baked, frosted, and chilled just hours before it reaches your celebration.
                    </p>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. Meet The Founder */}
      <section className="py-20 bg-brand-cream/40 border-y border-brand-rose/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="font-script text-2xl text-brand-strawberry mb-2 block">Hello, I'm Hansi</span>
          <h2 className="font-heading font-medium text-3xl sm:text-4xl text-brand-brown mb-8">The Baker Behind the Box</h2>
          
          <div className="bg-white rounded-[32px] p-8 sm:p-12 shadow-boutique border border-brand-rose/30 relative">
            <div className="w-24 h-24 rounded-full bg-brand-blush border-4 border-white shadow-md mx-auto -mt-20 mb-6 flex items-center justify-center overflow-hidden">
              <span className="font-script text-4xl text-brand-strawberry">H</span>
            </div>
            
            <p className="text-sm sm:text-base text-brand-charcoal/85 leading-loose mb-6 font-medium">
              "I've always believed that the most beautiful conversations happen over a slice of cake. When I started Hansi Cakes, my vision was to bring back the lost art of true homemade taste—but elevate it with modern, breathtaking design. 
              <br/><br/>
              Whether I'm piping a tiny bento cake for a secret anniversary or stacking a grand floral wedding cake, I pour my heart into ensuring it tastes as spectacular as it looks. Thank you for inviting us to your sweetest moments."
            </p>
            
            <div className="flex items-center justify-center gap-1 text-brand-strawberry">
              <Star size={14} className="fill-brand-strawberry" />
              <Star size={14} className="fill-brand-strawberry" />
              <Star size={14} className="fill-brand-strawberry" />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Final CTA */}
      <section className="py-24 text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="font-heading font-medium text-3xl text-brand-brown mb-4">Ready for something sweet?</h2>
          <p className="text-sm text-brand-charcoal/70 mb-8">Browse our signature collection or talk to us about a custom creation.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/cakes" className="bg-brand-strawberry text-white px-8 py-3.5 rounded-full text-sm font-semibold hover:bg-brand-berry transition-all shadow-boutique">
              Shop Signature Cakes
            </Link>
            <Link to="/custom-cake" className="bg-white text-brand-brown border border-brand-rose/60 hover:border-brand-strawberry hover:bg-brand-blush/40 px-8 py-3.5 rounded-full text-sm font-medium transition-all shadow-sm">
              Custom Cake Studio
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
};

export default About;
