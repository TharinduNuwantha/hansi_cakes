import { MapPin, Phone, Mail, Heart, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const Contact = () => {
  return (
    <div className="bg-brand-softwhite min-h-screen py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-12">
          <h1 className="font-heading font-bold text-4xl text-brand-brown mb-4">Contact Us</h1>
          <p className="text-brand-charcoal/70 max-w-2xl mx-auto">
            We'd love to hear from you. Whether you have a question about an order, want to collaborate, or just want to say hello.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-brand-rose/20">
          
          <div>
            <h3 className="font-heading font-semibold text-2xl text-brand-brown mb-6">Get in Touch</h3>
            
            <ul className="space-y-6 text-brand-charcoal mb-8">
              <li className="flex items-start">
                <div className="bg-brand-blush p-2 rounded-full text-brand-strawberry mr-4">
                  <MapPin size={20} />
                </div>
                <div>
                  <h4 className="font-medium text-brand-brown">Location</h4>
                  <p className="text-sm text-brand-charcoal/80">123 Bakery Lane, Colombo 03, Sri Lanka</p>
                </div>
              </li>
              <li className="flex items-start">
                <div className="bg-brand-blush p-2 rounded-full text-brand-strawberry mr-4">
                  <Phone size={20} />
                </div>
                <div>
                  <h4 className="font-medium text-brand-brown">Phone / WhatsApp</h4>
                  <p className="text-sm text-brand-charcoal/80">+94 77 123 4567</p>
                </div>
              </li>
              <li className="flex items-start">
                <div className="bg-brand-blush p-2 rounded-full text-brand-strawberry mr-4">
                  <Mail size={20} />
                </div>
                <div>
                  <h4 className="font-medium text-brand-brown">Email</h4>
                  <p className="text-sm text-brand-charcoal/80">hello@hansicakes.lk</p>
                </div>
              </li>
            </ul>

            <h3 className="font-heading font-semibold text-xl text-brand-brown mb-4">Follow Us</h3>
            <div className="flex space-x-4">
              <a href="#" className="bg-brand-softwhite p-3 rounded-full text-brand-strawberry hover:bg-brand-strawberry hover:text-white transition-colors">
                <Heart size={20} />
              </a>
              <a href="#" className="bg-brand-softwhite p-3 rounded-full text-brand-strawberry hover:bg-brand-strawberry hover:text-white transition-colors">
                <MessageCircle size={20} />
              </a>
            </div>
          </div>

          <div>
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); toast.success("Message sent! We'll get back to you soon."); }}>
              <div>
                <label className="block text-sm font-medium text-brand-charcoal mb-1">Name</label>
                <input required type="text" className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-strawberry/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-brand-charcoal mb-1">Email</label>
                <input required type="email" className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-strawberry/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-brand-charcoal mb-1">Message</label>
                <textarea required rows={5} className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-strawberry/50"></textarea>
              </div>
              <button type="submit" className="w-full bg-brand-strawberry text-white rounded-full py-3.5 font-semibold hover:bg-brand-brown transition-all shadow-lg shadow-brand-strawberry/20">
                Send Message
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Contact;
