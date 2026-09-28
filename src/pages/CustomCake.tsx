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
      <div className="bg-brand-softwhite min-h-[80vh] flex flex-col items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-10 max-w-lg w-full text-center border border-brand-rose/20 shadow-xl">
          <div className="w-20 h-20 bg-brand-blush text-brand-strawberry rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} />
          </div>
          <h2 className="font-heading font-bold text-3xl text-brand-brown mb-4">Request Sent!</h2>
          <p className="text-brand-charcoal/80 mb-8">
            Thank you for trusting Hansi Cakes with your special occasion. We have received your custom cake request and will contact you via WhatsApp or phone within 24 hours to discuss details and pricing.
          </p>
          <button onClick={() => window.location.href = '/'} className="bg-brand-strawberry text-white px-8 py-3 rounded-full font-medium hover:bg-brand-brown transition-colors w-full">
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-brand-softwhite min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-12">
          <span className="text-brand-strawberry text-sm font-semibold tracking-wider uppercase mb-2 block">Let's Create Together</span>
          <h1 className="font-heading font-bold text-3xl md:text-5xl text-brand-brown mb-4">Order a Custom Cake</h1>
          <p className="text-brand-charcoal/70 max-w-2xl mx-auto">
            Have a unique idea for a birthday, wedding, or special event? Tell us what you're imagining, and we'll bake it into reality.
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-brand-rose/20 overflow-hidden">
          <div className="flex flex-col md:flex-row">
            
            <div className="md:w-1/3 bg-brand-brown text-brand-cream p-8 md:p-10 flex flex-col justify-between">
              <div>
                <h3 className="font-heading font-semibold text-2xl mb-4 text-white">The Process</h3>
                <ol className="space-y-6 text-sm text-brand-cream/80">
                  <li className="flex gap-3">
                    <span className="font-bold text-brand-strawberry">01</span>
                    <span>Fill out the request form with as many details as possible.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-bold text-brand-strawberry">02</span>
                    <span>We review your request and contact you to confirm details and provide a quote.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-bold text-brand-strawberry">03</span>
                    <span>Pay a 50% deposit to secure your booking.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-bold text-brand-strawberry">04</span>
                    <span>Enjoy your custom handcrafted masterpiece!</span>
                  </li>
                </ol>
              </div>
              <div className="mt-12 pt-8 border-t border-brand-cream/20">
                <p className="text-xs text-brand-cream/60">
                  Please allow at least 3-7 days notice for custom orders. For elaborate wedding cakes, we recommend 1-2 months notice.
                </p>
              </div>
            </div>

            <div className="md:w-2/3 p-6 md:p-10">
              <form onSubmit={handleSubmit} className="space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-brand-charcoal mb-1">Name *</label>
                    <input required type="text" name="name" onChange={handleChange} className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-strawberry/50" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-brand-charcoal mb-1">WhatsApp / Phone *</label>
                    <input required type="tel" name="phone" onChange={handleChange} className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-strawberry/50" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-brand-charcoal mb-1">Occasion / Cake Type</label>
                    <select name="cakeType" onChange={handleChange} className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-strawberry/50">
                      <option value="">Select...</option>
                      <option value="birthday">Birthday</option>
                      <option value="wedding">Wedding</option>
                      <option value="anniversary">Anniversary</option>
                      <option value="corporate">Corporate Event</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-brand-charcoal mb-1">Preferred Date *</label>
                    <input required type="date" name="date" onChange={handleChange} className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-strawberry/50" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-brand-charcoal mb-1">Number of Servings</label>
                    <input type="text" name="servings" placeholder="e.g. 15-20 people" onChange={handleChange} className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-strawberry/50" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-brand-charcoal mb-1">Estimated Budget (LKR)</label>
                    <input type="text" name="budget" placeholder="e.g. 10000" onChange={handleChange} className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-strawberry/50" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-brand-charcoal mb-1">Design Theme & Details *</label>
                  <textarea required name="details" rows={4} onChange={handleChange} placeholder="Tell us about the colors, flavors, theme, and any special message..." className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-strawberry/50"></textarea>
                </div>

                <div className="border-2 border-dashed border-brand-rose/50 rounded-xl p-6 flex flex-col items-center justify-center text-center hover:bg-brand-blush/10 cursor-pointer transition-colors">
                  <Camera size={24} className="text-brand-strawberry mb-2" />
                  <p className="text-sm font-medium text-brand-brown">Upload Reference Images</p>
                  <p className="text-xs text-brand-charcoal/60 mt-1">PNG, JPG up to 5MB (Demo only)</p>
                </div>

                <button type="submit" className="w-full bg-brand-strawberry text-white rounded-full py-4 font-semibold hover:bg-brand-brown transition-all shadow-lg shadow-brand-strawberry/20 flex items-center justify-center">
                  Submit Request <Send size={18} className="ml-2" />
                </button>
              </form>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default CustomCake;
