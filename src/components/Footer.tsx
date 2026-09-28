import React from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, MapPin, Phone, Mail, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-brand-rose/10 pt-16 pb-8 mt-20 border-t border-brand-rose/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="font-heading font-bold text-2xl text-brand-brown tracking-wider mb-4 block">
              HANSI CAKES
            </Link>
            <p className="text-brand-charcoal/80 mb-6 font-medium">
              Sweet moments, beautifully baked.
            </p>
            <div className="flex space-x-4 text-brand-brown">
              <a href="#" className="hover:text-brand-strawberry transition-colors"><Heart size={20} /></a>
              <a href="#" className="hover:text-brand-strawberry transition-colors"><MessageCircle size={20} /></a>
              <a href="#" className="hover:text-brand-strawberry transition-colors">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg>
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-lg text-brand-brown mb-4">Quick Links</h4>
            <ul className="space-y-2 text-brand-charcoal/80">
              <li><Link to="/cakes" className="hover:text-brand-strawberry transition-colors">Shop Cakes</Link></li>
              <li><Link to="/custom-cake" className="hover:text-brand-strawberry transition-colors">Custom Orders</Link></li>
              <li><Link to="/about" className="hover:text-brand-strawberry transition-colors">Our Story</Link></li>
              <li><Link to="/contact" className="hover:text-brand-strawberry transition-colors">Contact Us</Link></li>
              <li><Link to="/faq" className="hover:text-brand-strawberry transition-colors">FAQs</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-lg text-brand-brown mb-4">Support</h4>
            <ul className="space-y-2 text-brand-charcoal/80">
              <li><Link to="/delivery" className="hover:text-brand-strawberry transition-colors">Delivery Information</Link></li>
              <li><Link to="/orders" className="hover:text-brand-strawberry transition-colors">Track Order</Link></li>
              <li><Link to="#" className="hover:text-brand-strawberry transition-colors">Terms & Conditions</Link></li>
              <li><Link to="#" className="hover:text-brand-strawberry transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-lg text-brand-brown mb-4">Contact</h4>
            <ul className="space-y-4 text-brand-charcoal/80">
              <li className="flex items-start space-x-3">
                <MapPin size={18} className="mt-0.5 text-brand-strawberry flex-shrink-0" />
                <span>123 Bakery Lane, Colombo 03, Sri Lanka</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone size={18} className="text-brand-strawberry flex-shrink-0" />
                <span>+94 77 123 4567</span>
              </li>
              <li className="flex items-center space-x-3">
                <MessageCircle size={18} className="text-brand-strawberry flex-shrink-0" />
                <span>+94 77 123 4567 (WhatsApp)</span>
              </li>
              <li className="flex items-center space-x-3">
                <Mail size={18} className="text-brand-strawberry flex-shrink-0" />
                <span>hello@hansicakes.lk</span>
              </li>
            </ul>
          </div>
          
        </div>
        
        <div className="pt-8 border-t border-brand-rose/20 text-center text-sm text-brand-charcoal/60">
          <p>&copy; {new Date().getFullYear()} Hansi Cakes. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
