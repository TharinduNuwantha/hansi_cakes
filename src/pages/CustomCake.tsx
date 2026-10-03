import React, { useState } from 'react';
import { Camera, Send, CheckCircle } from 'lucide-react';

const CustomCake = () => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    cakeType: '',
    date: '',
    servings: '',
    theme: '',
    budget: '',
    details: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
    // In a real app, this would send an API request
  };

  if (isSubmitted) {
    return (
      <div className="bg-brand-softwhite min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-blush/40 rounded-full blur-3xl"></div>
        <div className="bg-white rounded-[32px] p-12 max-w-xl w-full text-center border border-brand-rose/20 shadow-boutique relative z-10">
          <div className="w-24 h-24 bg-brand-blush text-brand-strawberry rounded-full flex items-center justify-center mx-auto mb-8 relative">
            <div className="absolute inset-0 bg-brand-strawberry/10 rounded-full animate-ping"></div>
            <CheckCircle size={48} />
          </div>
          <span className="font-script text-3xl text-brand-strawberry mb-2 block">Thank you</span>
          <h2 className="font-heading font-medium text-4xl text-brand-brown mb-6">Request Received</h2>
          <p className="text-brand-charcoal/80 mb-10 leading-loose">
            We're thrilled to be part of your special celebration. Our studio team is reviewing your details and will reach out via WhatsApp within 24 hours to finalize your bespoke design.
          </p>
          <button onClick={() => window.location.href = '/'} className="bg-brand-strawberry text-white px-10 py-4 rounded-full font-semibold hover:bg-brand-berry transition-all shadow-boutique text-sm w-full sm:w-auto">
            Return to Boutique
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-brand-softwhite min-h-screen py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-16 relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-brand-cream/80 rounded-full blur-3xl -z-10"></div>
          <span className="font-script text-2xl text-brand-strawberry mb-2 block">Let's Create Together</span>
          <h1 className="font-heading font-medium text-4xl md:text-5xl lg:text-6xl text-brand-brown mb-6">Bespoke Cake Studio</h1>
          <p className="text-brand-charcoal/70 max-w-2xl mx-auto leading-relaxed">
            From intimate vintage heart cakes to towering floral masterpieces. Share your vision, and we'll bake it into reality.
          </p>
        </div>

        <div className="bg-white rounded-[32px] shadow-boutique border border-brand-rose/20 overflow-hidden relative">
          
          <div className="flex flex-col lg:flex-row">
            
            {/* Left Sidebar - Information */}
            <div className="lg:w-1/3 bg-brand-brown text-brand-cream p-10 lg:p-12 flex flex-col justify-between relative overflow-hidden">
              {/* Decorative elements */}
              <div className="absolute -top-24 -left-24 w-64 h-64 border border-brand-cream/10 rounded-full opacity-50"></div>
              <div className="absolute -bottom-32 -right-32 w-80 h-80 border-2 border-brand-cream/5 rounded-full"></div>
              
              <div className="relative z-10">
                <span className="text-brand-strawberry/80 text-xs font-bold tracking-[0.2em] uppercase mb-4 block">How it works</span>
                <h3 className="font-heading font-medium text-3xl mb-10 text-white">The Artisan Process</h3>
                
                <ol className="space-y-8 text-[15px] text-brand-cream/80">
                  <li className="flex gap-4">
                    <span className="font-script text-2xl text-brand-strawberry shrink-0 leading-none">01</span>
                    <span className="leading-relaxed">Share your ideas, references, and flavor cravings through our inquiry form.</span>
                  </li>
                  <li className="flex gap-4">
                    <span className="font-script text-2xl text-brand-strawberry shrink-0 leading-none">02</span>
                    <span className="leading-relaxed">We'll review your vision and reach out to discuss the finer details and provide a quote.</span>
                  </li>
                  <li className="flex gap-4">
                    <span className="font-script text-2xl text-brand-strawberry shrink-0 leading-none">03</span>
                    <span className="leading-relaxed">Secure your date in our oven schedule with a 50% deposit.</span>
                  </li>
                  <li className="flex gap-4">
                    <span className="font-script text-2xl text-brand-strawberry shrink-0 leading-none">04</span>
                    <span className="leading-relaxed">Pick up your freshly baked masterpiece (or arrange delivery) on your special day.</span>
                  </li>
                </ol>
              </div>
              
              <div className="mt-12 pt-8 border-t border-brand-cream/10 relative z-10">
                <p className="text-sm text-brand-cream/60 leading-loose">
                  <strong className="text-brand-cream/90 font-medium">Please Note:</strong> Custom designs require at least 5-7 days notice. For multi-tier wedding cakes, we recommend booking 1-2 months in advance.
                </p>
              </div>
            </div>

            {/* Right Side - Form */}
            <div className="lg:w-2/3 p-8 sm:p-12 lg:p-16">
              <form onSubmit={handleSubmit} className="space-y-8">
                
                {/* Section 1: Contact */}
                <div>
                  <h4 className="font-heading text-xl text-brand-brown mb-6 border-b border-brand-rose/20 pb-2">Your Details</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-brand-charcoal/60 mb-2">Name *</label>
                      <input required type="text" name="name" onChange={handleChange} className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-[16px] px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-strawberry/40 transition-all placeholder-brand-muted" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-brand-charcoal/60 mb-2">WhatsApp / Phone *</label>
                      <input required type="tel" name="phone" onChange={handleChange} className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-[16px] px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-strawberry/40 transition-all placeholder-brand-muted" />
                    </div>
                  </div>
                </div>

                {/* Section 2: Event */}
                <div>
                  <h4 className="font-heading text-xl text-brand-brown mb-6 border-b border-brand-rose/20 pb-2">Event Details</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-brand-charcoal/60 mb-2">Occasion</label>
                      <select name="cakeType" onChange={handleChange} className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-[16px] px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-strawberry/40 transition-all text-brand-charcoal">
                        <option value="">Select an occasion...</option>
                        <option value="birthday">Birthday</option>
                        <option value="wedding">Wedding / Engagement</option>
                        <option value="anniversary">Anniversary</option>
                        <option value="babyshower">Baby Shower</option>
                        <option value="other">Other Celebration</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-brand-charcoal/60 mb-2">Date Needed *</label>
                      <input required type="date" name="date" onChange={handleChange} className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-[16px] px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-strawberry/40 transition-all text-brand-charcoal" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-brand-charcoal/60 mb-2">Guest Count</label>
                      <input type="text" name="servings" placeholder="e.g. 15-20 people" onChange={handleChange} className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-[16px] px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-strawberry/40 transition-all placeholder-brand-muted" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-brand-charcoal/60 mb-2">Estimated Budget (LKR)</label>
                      <input type="text" name="budget" placeholder="e.g. 15,000" onChange={handleChange} className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-[16px] px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-strawberry/40 transition-all placeholder-brand-muted" />
                    </div>
                  </div>
                </div>

                {/* Section 3: Design */}
                <div>
                  <h4 className="font-heading text-xl text-brand-brown mb-6 border-b border-brand-rose/20 pb-2">The Vision</h4>
                  <div className="mb-6">
                    <label className="block text-xs font-bold uppercase tracking-wider text-brand-charcoal/60 mb-2">Design Details & Flavors *</label>
                    <textarea required name="details" rows={5} onChange={handleChange} placeholder="Tell us about your dream cake. Mention specific colors, flavors (e.g. chocolate fudge, vanilla raspberry), styles (e.g. vintage piping, floral), and any special messages to be written..." className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-[16px] px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-strawberry/40 transition-all placeholder-brand-muted resize-y"></textarea>
                  </div>

                  <div className="border-2 border-dashed border-brand-rose/40 rounded-[24px] p-8 flex flex-col items-center justify-center text-center hover:bg-brand-blush/30 cursor-pointer transition-colors bg-brand-softwhite/50">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mb-3 shadow-sm">
                      <Camera size={20} className="text-brand-strawberry" />
                    </div>
                    <p className="text-sm font-semibold text-brand-brown mb-1">Add Inspiration Images</p>
                    <p className="text-xs text-brand-charcoal/50">Click to upload references (PNG, JPG max 5MB)</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-brand-rose/20 mt-10">
                  <button type="submit" className="w-full bg-brand-strawberry text-white rounded-full py-4.5 font-semibold hover:bg-brand-berry transition-all shadow-boutique flex items-center justify-center text-[15px] group">
                    Submit Inquiry <Send size={18} className="ml-2 transform group-hover:translate-x-1 transition-transform" />
                  </button>
                  <p className="text-center text-xs text-brand-charcoal/40 mt-4">
                    Submitting this form does not confirm your order. We will contact you to finalize details.
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default CustomCake;
