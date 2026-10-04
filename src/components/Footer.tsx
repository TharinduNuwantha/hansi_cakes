import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Heart, Sparkles, MessageCircle, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const Footer = () => {
  return (
    <footer className="bg-brand-cream/80 text-brand-charcoal pt-16 pb-8 border-t border-brand-rose/30 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Sweet Club Newsletter / Invitation Box */}
        <div className="bg-white rounded-[26px] p-6 sm:p-10 border border-brand-rose/30 shadow-boutique mb-16 -mt-8 relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7">
              <span className="font-script text-2xl text-brand-strawberry block mb-1">Stay sweet with us</span>
              <h3 className="font-heading font-medium text-2xl sm:text-3xl text-brand-brown">
                Join the Hansi Sweet Club
              </h3>
              <p className="text-xs sm:text-sm text-brand-muted mt-1 max-w-lg">
                Receive secret seasonal flavors, priority slots for holiday bakes, and 10% off your birthday cake order.
              </p>
            </div>
            
            <div className="lg:col-span-5">
              <form onSubmit={(e) => { e.preventDefault(); toast.success("Welcome to the Hansi Sweet Club! 🌸"); }} className="flex gap-2">
                <input 
                  type="email" 
                  required
                  placeholder="Enter your email address..."
                  className="flex-grow bg-brand-softwhite border border-brand-rose/40 rounded-full px-4 py-3 text-xs sm:text-sm text-brand-charcoal placeholder:text-brand-muted/70 focus:outline-none focus:ring-1 focus:ring-brand-strawberry"
                />
                <button 
                  type="submit"
                  className="bg-brand-strawberry hover:bg-brand-berry text-white px-5 sm:px-6 py-3 rounded-full text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center flex-shrink-0 shadow-xs"
                >
                  <span>Join</span>
                  <ArrowRight size={14} className="ml-1" />
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Main Footer Directory */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 mb-12">

          {/* Brand & Ethos */}
          <div className="lg:col-span-4">
            <Link to="/" className="flex items-center space-x-3 mb-4 group">
              <div className="w-9 h-9 rounded-full bg-brand-blush border border-brand-rose/40 flex items-center justify-center text-brand-strawberry">
                <span className="font-heading font-bold text-base italic">H</span>
              </div>
              <div>
                <span className="font-heading font-bold text-xl tracking-[0.06em] text-brand-brown block">
                  HANSI CAKES
                </span>
                <span className="text-[9px] uppercase tracking-[0.25em] text-brand-muted -mt-0.5 block font-medium">
                  Artisan Patisserie · Colombo
                </span>
              </div>
            </Link>
            
            <p className="text-xs text-brand-charcoal/80 leading-relaxed mb-6 font-normal max-w-sm">
              Dedicated to the art of fine baking. Handcrafted celebration cakes, bespoke bridal centerpieces, and delicate bento boxes baked fresh daily with pure butter and real ingredients.
            </p>

            <div className="flex space-x-3">
              <a 
                href="https://instagram.com" 
                target="_blank" 
                rel="noreferrer" 
                aria-label="Instagram"
                className="w-8 h-8 rounded-full bg-white border border-brand-rose/30 text-brand-strawberry hover:bg-brand-strawberry hover:text-white flex items-center justify-center transition-colors text-xs font-bold"
              >
                ig
              </a>
              <a 
                href="https://wa.me/94771234567" 
                target="_blank" 
                rel="noreferrer" 
                aria-label="WhatsApp"
                className="w-8 h-8 rounded-full bg-white border border-brand-rose/30 text-[#25D366] hover:bg-[#25D366] hover:text-white flex items-center justify-center transition-colors"
              >
                <MessageCircle size={15} />
              </a>
              <a 
                href="https://facebook.com" 
                target="_blank" 
                rel="noreferrer" 
                aria-label="Facebook"
                className="w-8 h-8 rounded-full bg-white border border-brand-rose/30 text-brand-charcoal hover:bg-brand-strawberry hover:text-white flex items-center justify-center transition-colors text-xs font-bold"
              >
                fb
              </a>
            </div>
          </div>

          {/* Quick Links / Collections */}
          <div className="lg:col-span-2">
            <h4 className="font-heading font-semibold text-sm text-brand-brown mb-4 uppercase tracking-wider">
              Collections
            </h4>
            <ul className="space-y-2.5 text-xs text-brand-charcoal/80 font-medium">
              <li><Link to="/cakes" className="hover:text-brand-strawberry transition-colors">All Cakes</Link></li>
              <li><Link to="/cakes" className="hover:text-brand-strawberry transition-colors">Bento & Petite</Link></li>
              <li><Link to="/cakes" className="hover:text-brand-strawberry transition-colors">Signature Birthday</Link></li>
              <li><Link to="/cakes" className="hover:text-brand-strawberry transition-colors">Chocolate Truffles</Link></li>
              <li><Link to="/custom-cake" className="hover:text-brand-strawberry transition-colors">Wedding Creations</Link></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div className="lg:col-span-3">
            <h4 className="font-heading font-semibold text-sm text-brand-brown mb-4 uppercase tracking-wider">
              Customer Care
            </h4>
            <ul className="space-y-2.5 text-xs text-brand-charcoal/80 font-medium">
              <li><Link to="/about" className="hover:text-brand-strawberry transition-colors">Our Baking Story</Link></li>
              <li><Link to="/custom-cake" className="hover:text-brand-strawberry transition-colors">Custom Cake Consultations</Link></li>
              <li><Link to="/orders" className="hover:text-brand-strawberry transition-colors">Track Order & History</Link></li>
              <li><Link to="/contact" className="hover:text-brand-strawberry transition-colors">Delivery Zones (Colombo)</Link></li>
              <li><Link to="/contact" className="hover:text-brand-strawberry transition-colors">Cake Storage & Care Guide</Link></li>
            </ul>
          </div>

          {/* Kitchen Studio & Hours */}
          <div className="lg:col-span-3">
            <h4 className="font-heading font-semibold text-sm text-brand-brown mb-4 uppercase tracking-wider">
              Bakery Studio
            </h4>
            <ul className="space-y-3 text-xs text-brand-charcoal/80">
              <li className="flex items-start gap-2.5">
                <MapPin size={15} className="mt-0.5 text-brand-strawberry flex-shrink-0" />
                <span>123 Bakery Lane, Colombo 03, Sri Lanka</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={15} className="text-brand-strawberry flex-shrink-0" />
                <span>+94 77 123 4567 (Orders & WhatsApp)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={15} className="text-brand-strawberry flex-shrink-0" />
                <span>hello@hansicakes.lk</span>
              </li>
              <li className="pt-2 text-[11px] text-brand-muted">
                <p className="font-medium text-brand-brown">Baking & Dispatch Hours:</p>
                <p>Tue – Sun: 8:30 AM – 7:30 PM (Closed Mondays)</p>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Copyright & Guarantee */}
        <div className="pt-6 border-t border-brand-rose/25 flex flex-col sm:flex-row justify-between items-center text-xs text-brand-muted gap-3">
          <p>&copy; {new Date().getFullYear()} Hansi Cakes Patisserie. All rights reserved.</p>
          <div className="flex items-center gap-1 text-xs">
            <span>Baked with pure passion & butter in Sri Lanka</span>
            <Heart size={12} className="text-brand-strawberry fill-brand-strawberry inline ml-1" />
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
