import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Heart, Search, Menu, X, User, LogOut } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { cartCount } = useCart();
  const { favorites } = useFavorites();
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Cakes', path: '/cakes' },
    { name: 'Custom Cakes', path: '/custom-cake' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <header className="fixed w-full top-0 z-50 bg-white/80 backdrop-blur-md border-b border-brand-rose/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* Logo */}
          <Link to="/" className="flex-shrink-0 flex items-center">
            <span className="font-heading font-bold text-2xl text-brand-brown tracking-wider">
              HANSI CAKES
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                to={link.path}
                className="text-brand-charcoal hover:text-brand-strawberry transition-colors font-medium"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Icons */}
          <div className="hidden md:flex items-center space-x-6 text-brand-charcoal">
            <button className="hover:text-brand-strawberry transition-colors">
              <Search size={20} />
            </button>
            <Link to="/favorites" className="hover:text-brand-strawberry transition-colors relative">
              <Heart size={20} />
              {favorites.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-brand-strawberry text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                  {favorites.length}
                </span>
              )}
            </Link>
            <Link to="/cart" className="hover:text-brand-strawberry transition-colors relative">
              <ShoppingBag size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-brand-strawberry text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
            
            {isAuthenticated ? (
              <div className="relative group">
                <button className="flex items-center space-x-1 hover:text-brand-strawberry transition-colors">
                  <User size={20} />
                  <span className="text-sm font-medium">{user?.first_name}</span>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-100 rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 py-2">
                  <Link to="/orders" className="block px-4 py-2 text-sm text-slate-700 hover:bg-brand-rose/10">My Orders</Link>
                  {user?.role === 'admin' && (
                    <Link to="/admin" className="block px-4 py-2 text-sm text-slate-700 hover:bg-brand-rose/10">Admin Dashboard</Link>
                  )}
                  <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center">
                    <LogOut size={16} className="mr-2" />
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <Link to="/login" className="hover:text-brand-strawberry transition-colors flex items-center space-x-1">
                <User size={20} />
                <span className="text-sm font-medium">Sign In</span>
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-4">
            <Link to="/cart" className="relative text-brand-charcoal">
              <ShoppingBag size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-brand-strawberry text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-brand-charcoal"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-brand-rose/20 pb-4">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 border-b border-brand-rose/10 mb-2">
            {isAuthenticated ? (
              <div className="px-3 py-2 flex items-center space-x-2 text-brand-charcoal font-medium">
                <User size={18} className="text-brand-strawberry" />
                <span>Hi, {user?.first_name}</span>
              </div>
            ) : (
              <Link to="/login" className="block px-3 py-2 text-base font-medium text-brand-strawberry" onClick={() => setIsMobileMenuOpen(false)}>
                Sign In / Register
              </Link>
            )}
          </div>
          
          <div className="px-2 space-y-1 sm:px-3">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className="block px-3 py-2 text-base font-medium text-brand-charcoal hover:text-brand-strawberry hover:bg-brand-blush/20 rounded-md"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.name}
              </Link>
            ))}
            <Link
              to="/favorites"
              className="block px-3 py-2 text-base font-medium text-brand-charcoal hover:text-brand-strawberry hover:bg-brand-blush/20 rounded-md"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Favorites ({favorites.length})
            </Link>
            
            {isAuthenticated && (
              <>
                <Link
                  to="/orders"
                  className="block px-3 py-2 text-base font-medium text-brand-charcoal hover:text-brand-strawberry hover:bg-brand-blush/20 rounded-md"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  My Orders
                </Link>
                {user?.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="block px-3 py-2 text-base font-medium text-brand-charcoal hover:text-brand-strawberry hover:bg-brand-blush/20 rounded-md"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Admin Dashboard
                  </Link>
                )}
                <button
                  onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }}
                  className="w-full text-left px-3 py-2 text-base font-medium text-red-600 hover:bg-red-50 rounded-md"
                >
                  Sign Out
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
