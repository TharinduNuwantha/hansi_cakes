import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Heart, Search, Menu, X, User, LogOut, Sparkles, PhoneCall } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const { cartCount, cartTotal } = useCart();
  const { favorites } = useFavorites();
  const { isAuthenticated, user, logout } = useAuth();
  
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/cakes?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
      setSearchQuery('');
    }
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Cakes', path: '/cakes' },
    { name: 'Custom Cakes', path: '/custom-cake' },
    { name: 'Our Story', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <header className="fixed w-full top-0 z-50 transition-all duration-300">
      {/* Top Boutique Announcement Bar */}
      <div className="bg-brand-brown text-brand-cream/90 text-xs py-1.5 px-4 tracking-wider uppercase flex justify-between items-center border-b border-white/10">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <div className="hidden sm:flex items-center space-x-2 text-[11px] font-light">
            <Sparkles size={12} className="text-brand-rose" />
            <span>Handcrafted in Colombo with 100% pure butter & love</span>
          </div>
          <div className="mx-auto sm:mx-0 flex items-center space-x-4 text-[11px]">
            <span className="hidden md:inline text-brand-cream/60">Delivering across Colombo & suburbs</span>
            <a 
              href="https://wa.me/94771234567" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-brand-rose hover:text-white transition-colors flex items-center gap-1 font-medium"
            >
              <PhoneCall size={11} /> +94 77 123 4567
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="bg-white/95 backdrop-blur-md border-b border-brand-rose/20 shadow-boutique-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            
            {/* Brand Logo & Monogram */}
            <Link to="/" className="flex items-center space-x-3.5 group">
              <div className="relative w-12 h-12 flex items-center justify-center">
                {/* Soft glowing backdrop on hover */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-brand-strawberry/20 via-brand-rose/30 to-brand-blush opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300 shadow-boutique-sm" />
                {/* Ornate Patisserie Emblem SVG */}
                <svg
                  viewBox="0 0 48 48"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="relative w-11 h-11 text-brand-brown group-hover:text-brand-strawberry transition-colors duration-300"
                >
                  {/* Outer delicate double ring */}
                  <circle
                    cx="24"
                    cy="24"
                    r="21"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeOpacity="0.35"
                  />
                  <circle
                    cx="24"
                    cy="24"
                    r="18.5"
                    stroke="currentColor"
                    strokeWidth="0.75"
                    strokeDasharray="2 2"
                    strokeOpacity="0.45"
                  />
                  {/* Stylized tiered cake & crown/cherry accent */}
                  <path
                    d="M15 31.5H33M16.5 31.5V26C16.5 24.8954 17.3954 24 18.5 24H29.5C30.6046 24 31.5 24.8954 31.5 26V31.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M19 24V20C19 18.8954 19.8954 18 21 18H27C28.1046 18 29 18.8954 29 20V24"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Scalloped icing drip */}
                  <path
                    d="M16.5 26.5C18 27.8 19.5 27.8 21 26.5C22.5 27.8 25.5 27.8 27 26.5C28.5 27.8 30 27.8 31.5 26.5"
                    stroke="#D94A64"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />
                  {/* Top cherry / sparkle */}
                  <circle cx="24" cy="14.5" r="2" fill="#D94A64" />
                  <path
                    d="M24 12.5C24.5 11 26 10.5 27 11"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <div className="flex flex-col">
                <div className="flex items-baseline gap-1">
                  <span className="font-heading font-bold text-2xl tracking-[0.08em] text-brand-brown group-hover:text-brand-strawberry transition-colors duration-300">
                    HANSI
                  </span>
                  <span className="font-heading italic font-semibold text-2xl tracking-[0.04em] text-brand-strawberry">
                    Cakes
                  </span>
                </div>
                <div className="flex items-center gap-1.5 -mt-1">
                  <span className="h-[1px] w-3 bg-brand-rose/70" />
                  <span className="text-[9.5px] uppercase tracking-[0.28em] text-brand-muted font-medium">
                    Artisan Patisserie
                  </span>
                  <span className="h-[1px] w-3 bg-brand-rose/70" />
                </div>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center space-x-9">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link 
                    key={link.name} 
                    to={link.path}
                    className={`relative py-1 text-sm font-medium transition-colors tracking-wide ${
                      isActive 
                        ? 'text-brand-strawberry font-semibold' 
                        : 'text-brand-charcoal/85 hover:text-brand-strawberry'
                    }`}
                  >
                    {link.name}
                    {isActive && (
                      <span className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-4 h-0.5 bg-brand-strawberry rounded-full"></span>
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Right Action Utilities */}
            <div className="hidden sm:flex items-center space-x-4 lg:space-x-5 text-brand-charcoal">
              {/* Search Toggle */}
              <div className="relative">
                {isSearchOpen ? (
                  <form onSubmit={handleSearchSubmit} className="flex items-center">
                    <input
                      type="text"
                      placeholder="Search cakes, flavors..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      autoFocus
                      className="w-48 lg:w-60 bg-brand-softwhite border border-brand-rose/60 rounded-full px-4 py-1.5 text-xs text-brand-charcoal focus:outline-none focus:ring-1 focus:ring-brand-strawberry"
                    />
                    <button 
                      type="button" 
                      onClick={() => setIsSearchOpen(false)}
                      className="ml-2 text-brand-muted hover:text-brand-strawberry p-1"
                    >
                      <X size={16} />
                    </button>
                  </form>
                ) : (
                  <button 
                    onClick={() => setIsSearchOpen(true)}
                    className="p-2 text-brand-charcoal/80 hover:text-brand-strawberry hover:bg-brand-blush/60 rounded-full transition-colors"
                    aria-label="Search"
                  >
                    <Search size={19} />
                  </button>
                )}
              </div>

              {/* Favorites Wishlist */}
              <Link 
                to="/favorites" 
                className="p-2 text-brand-charcoal/80 hover:text-brand-strawberry hover:bg-brand-blush/60 rounded-full transition-colors relative"
                aria-label="Wishlist"
              >
                <Heart size={19} />
                {favorites.length > 0 && (
                  <span className="absolute 0 top-0.5 right-0.5 bg-brand-strawberry text-white text-[10px] font-bold rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center shadow-xs">
                    {favorites.length}
                  </span>
                )}
              </Link>

              {/* Shopping Bag with pill counter */}
              <Link 
                to="/cart" 
                className="flex items-center gap-2 py-1.5 px-3 rounded-full bg-brand-blush/70 hover:bg-brand-strawberry text-brand-brown hover:text-white transition-all duration-200 border border-brand-rose/40"
              >
                <div className="relative">
                  <ShoppingBag size={18} />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-2 bg-brand-strawberry text-white text-[9px] font-bold rounded-full h-3.5 w-3.5 flex items-center justify-center group-hover:bg-white group-hover:text-brand-strawberry">
                      {cartCount}
                    </span>
                  )}
                </div>
                <span className="text-xs font-semibold">
                  {cartCount > 0 ? `${cartCount} Box${cartCount > 1 ? 'es' : ''}` : 'Bag'}
                </span>
              </Link>
              
              {/* User Account / Profile */}
              {isAuthenticated ? (
                <div className="relative group">
                  <button className="flex items-center space-x-2 py-1.5 px-3 rounded-full hover:bg-brand-blush/50 transition-colors border border-transparent hover:border-brand-rose/30">
                    <div className="w-7 h-7 rounded-full bg-brand-rose/40 text-brand-strawberry flex items-center justify-center text-xs font-bold uppercase">
                      {user?.first_name?.charAt(0) || 'U'}
                    </div>
                    <span className="text-xs font-medium text-brand-brown">{user?.first_name}</span>
                  </button>
                  <div className="absolute right-0 mt-2 w-52 bg-white border border-brand-rose/20 rounded-2xl shadow-boutique opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 py-2.5 z-50">
                    <div className="px-4 py-2 border-b border-brand-blush">
                      <p className="text-xs text-brand-muted">Signed in as</p>
                      <p className="text-sm font-semibold text-brand-brown truncate">{user?.first_name} {user?.last_name}</p>
                    </div>
                    <Link to="/orders" className="block px-4 py-2 text-xs text-brand-charcoal hover:bg-brand-blush/50 hover:text-brand-strawberry transition-colors">
                      My Orders & Sweet History
                    </Link>
                    <Link to="/favorites" className="block px-4 py-2 text-xs text-brand-charcoal hover:bg-brand-blush/50 hover:text-brand-strawberry transition-colors">
                      Saved Favorites
                    </Link>
                    {user?.role === 'admin' && (
                      <Link to="/admin" className="block px-4 py-2 text-xs text-brand-strawberry font-medium hover:bg-brand-blush/50 transition-colors">
                        Admin Dashboard
                      </Link>
                    )}
                    <div className="border-t border-brand-blush mt-1 pt-1">
                      <button 
                        onClick={handleLogout} 
                        className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center transition-colors"
                      >
                        <LogOut size={14} className="mr-2" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <Link 
                  to="/login" 
                  className="text-xs font-semibold text-brand-brown hover:text-brand-strawberry transition-colors flex items-center space-x-1.5 py-1.5 px-3 rounded-full hover:bg-brand-blush/50"
                >
                  <User size={16} />
                  <span>Sign In</span>
                </Link>
              )}
            </div>

            {/* Mobile Menu & Bag Buttons */}
            <div className="flex sm:hidden items-center space-x-3">
              <Link to="/cart" className="relative p-2 text-brand-charcoal">
                <ShoppingBag size={20} />
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 bg-brand-strawberry text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 text-brand-charcoal hover:text-brand-strawberry rounded-md"
                aria-label="Toggle menu"
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {isMobileMenuOpen && (
        <div className="sm:hidden bg-white/98 backdrop-blur-lg border-b border-brand-rose/30 shadow-boutique pb-6 transition-all duration-300">
          <div className="px-4 pt-3 pb-2 border-b border-brand-blush">
            {isAuthenticated ? (
              <div className="flex items-center space-x-3 py-1">
                <div className="w-9 h-9 rounded-full bg-brand-blush text-brand-strawberry flex items-center justify-center font-bold">
                  {user?.first_name?.charAt(0) || 'U'}
                </div>
                <div>
                  <p className="text-xs text-brand-muted">Welcome back</p>
                  <p className="text-sm font-semibold text-brand-brown">{user?.first_name} {user?.last_name}</p>
                </div>
              </div>
            ) : (
              <div className="flex gap-2 py-1">
                <Link 
                  to="/login" 
                  className="flex-1 text-center py-2 text-xs font-semibold text-brand-strawberry bg-brand-blush rounded-xl"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Sign In
                </Link>
                <Link 
                  to="/register" 
                  className="flex-1 text-center py-2 text-xs font-semibold text-white bg-brand-strawberry rounded-xl"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Register
                </Link>
              </div>
            )}
          </div>
          
          <div className="px-4 py-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`block px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  location.pathname === link.path 
                    ? 'bg-brand-blush text-brand-strawberry font-semibold' 
                    : 'text-brand-charcoal hover:bg-brand-softwhite'
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.name}
              </Link>
            ))}
            
            <Link
              to="/favorites"
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-brand-charcoal hover:bg-brand-softwhite"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <span>Saved Favorites</span>
              {favorites.length > 0 && (
                <span className="bg-brand-rose/40 text-brand-strawberry text-xs px-2 py-0.5 rounded-full font-bold">
                  {favorites.length}
                </span>
              )}
            </Link>
            
            {isAuthenticated && (
              <>
                <Link
                  to="/orders"
                  className="block px-3 py-2.5 rounded-xl text-sm font-medium text-brand-charcoal hover:bg-brand-softwhite"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  My Orders
                </Link>
                {user?.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="block px-3 py-2.5 rounded-xl text-sm font-medium text-brand-strawberry hover:bg-brand-blush"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Admin Dashboard
                  </Link>
                )}
                <button
                  onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }}
                  className="w-full text-left px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl flex items-center"
                >
                  <LogOut size={16} className="mr-2" />
                  Sign Out
                </button>
              </>
            )}
          </div>

          <div className="px-6 pt-3 border-t border-brand-blush text-xs text-brand-muted space-y-1">
            <p>Direct WhatsApp Concierge:</p>
            <p className="font-semibold text-brand-brown">+94 77 123 4567</p>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
