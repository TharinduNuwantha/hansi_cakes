import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/formatters';
import { calculateDistanceKm, getDeliveryFee, DELIVERY_CONFIG } from '../services/deliveryService';
import { saveOrder } from '../services/orderService';
import { MapPin, CreditCard, Banknote, AlertCircle, Loader, Search, Navigation } from 'lucide-react';

// Lazy load map to avoid SSR issues
const LocationPicker = lazy(() => import('../components/LocationPicker'));

// Default center: Colombo, Sri Lanka
const DEFAULT_POSITION: [number, number] = [6.9271, 79.8612];

const Checkout = () => {
  const { cart, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    addressNotes: ''
  });

  // Location State
  const [address, setAddress] = useState('');
  const [manualAddress, setManualAddress] = useState('');
  const [mapPosition, setMapPosition] = useState<[number, number]>(DEFAULT_POSITION);
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [deliveryFee, setDeliveryFee] = useState<number | 'external' | null>(null);
  
  // Search autocomplete state
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isReverseGeocoding, setIsReverseGeocoding] = useState(false);

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState<'online' | 'cod' | ''>('');
  const [deliveryMethod, setDeliveryMethod] = useState<'store_delivery' | 'uber' | 'pickme'>('store_delivery');

  // Processing State
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/checkout');
      return;
    }
    if (cart.length === 0) {
      navigate('/cart');
    }
  }, [isAuthenticated, cart, navigate]);

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: `${user.first_name} ${user.last_name}`.trim(),
        email: user.email || '',
        phone: user.phone || ''
      }));
    }
  }, [user]);

  // Helper: compute delivery from lat/lng
  const applyLocation = useCallback((lat: number, lng: number) => {
    setLocation({ lat, lng });
    setMapPosition([lat, lng]);
    const dist = calculateDistanceKm(
      DELIVERY_CONFIG.storeLocation.lat,
      DELIVERY_CONFIG.storeLocation.lng,
      lat,
      lng
    );
    setDistance(dist);
    const fee = getDeliveryFee(dist);
    setDeliveryFee(fee);
    if (dist > DELIVERY_CONFIG.maxCodDistanceKm) {
      setPaymentMethod(prev => prev === 'cod' ? '' : prev);
      setDeliveryMethod('uber');
    } else {
      setDeliveryMethod('store_delivery');
    }
  }, []);

  // Reverse geocode when user drags / clicks on map
  const handleMapLocationChange = useCallback(async (lat: number, lng: number) => {
    applyLocation(lat, lng);
    setIsReverseGeocoding(true);
    try {
      const res = await fetch(`http://127.0.0.1:8787/api/location/reverse?lat=${lat}&lng=${lng}`);
      if (res.ok) {
        const data = await res.json();
        const displayName = data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        // Only autofill if the user hasn't typed an address yet
        setManualAddress(prev => prev.trim() !== '' ? prev : displayName);
      }
    } catch {
      // Ignore reverse geocode failures
    } finally {
      setIsReverseGeocoding(false);
    }
  }, [applyLocation]);

  // Address search autocomplete (debounced)
  useEffect(() => {
    if (!searchQuery || searchQuery.length < 3) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`http://127.0.0.1:8787/api/location/search?q=${encodeURIComponent(searchQuery)}`);
        if (!res.ok) throw new Error('Failed');
        const data = await res.json();
        setSuggestions(Array.isArray(data) ? data : []);
      } catch {
        setSuggestions([]);
      } finally {
        setIsSearching(false);
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // User selects suggestion from dropdown
  const selectAddress = (place: any) => {
    const lat = parseFloat(place.lat);
    const lng = parseFloat(place.lon);
    setSearchQuery(place.display_name);
    
    // Only overwrite exact address if it's currently empty, so we don't wipe out their manual typing
    setManualAddress(prev => prev.trim() !== '' ? prev : place.display_name);
    
    setAddress(place.display_name);
    setShowSuggestions(false);
    applyLocation(lat, lng);
  };

  // Use browser GPS
  const handleUseMyLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      await handleMapLocationChange(coords.latitude, coords.longitude);
    }, () => {
      setError('Could not get your location. Please allow location access.');
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.phone || !address || !location) {
      setError('Please fill in all required fields and select or pin your delivery location on the map.');
      return;
    }

    if (!paymentMethod) {
      setError('Please select a payment method.');
      return;
    }

    if (paymentMethod === 'cod' && distance && distance > DELIVERY_CONFIG.maxCodDistanceKm) {
      setError('Cash on Delivery is unavailable for locations beyond 15 km.');
      return;
    }

    setIsProcessing(true);

    try {
      if (paymentMethod === 'online') {
        await new Promise(resolve => setTimeout(resolve, 1500));
      }

      const totalValue: number | string = deliveryFee === 'external' ? 'Calculated on dispatch' : (cartTotal + (deliveryFee as number));

      const orderData = {
        customer: {
          name: formData.name,
          phone: formData.phone,
          email: formData.email
        },
        items: cart,
        deliveryAddress: manualAddress || address,
        deliveryLocation: location,
        distanceKm: distance || 0,
        deliveryMethod,
        deliveryFee: deliveryFee === 'external' ? ('To be confirmed' as any) : (deliveryFee as number),
        paymentMethod,
        paymentStatus: paymentMethod === 'online' ? 'completed' : 'pending' as 'completed' | 'pending',
        subtotal: cartTotal,
        total: totalValue as any,
        estimatedDelivery: '1-2 hours after dispatch',
        notes: formData.addressNotes
      };

      const savedOrder = await saveOrder(orderData);
      clearCart();
      navigate(`/order-success/${savedOrder.orderId}`);

    } catch (err) {
      setError('Something went wrong processing your order. Please try again.');
      setIsProcessing(false);
    }
  };

  const totalAmount = deliveryFee === 'external' ? cartTotal : cartTotal + (deliveryFee || 0);

  return (
    <div className="bg-brand-softwhite min-h-screen py-8 md:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-heading font-bold text-3xl md:text-4xl text-brand-brown mb-8 text-center md:text-left">
          Checkout
        </h1>

        <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-8">
          
          <div className="flex-grow space-y-8">

            {/* Step 1: Customer Details */}
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-brand-rose/20">
              <h2 className="font-heading font-semibold text-xl text-brand-brown mb-6 flex items-center">
                <span className="w-8 h-8 rounded-full bg-brand-blush text-brand-strawberry flex items-center justify-center mr-3 text-sm">1</span>
                Customer Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-brand-charcoal mb-1">Full Name *</label>
                  <input type="text" name="name" required value={formData.name} onChange={handleInputChange} className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-strawberry/50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-brand-charcoal mb-1">Mobile Number *</label>
                  <input type="tel" name="phone" required placeholder="07XXXXXXXX" value={formData.phone} onChange={handleInputChange} className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-strawberry/50" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-brand-charcoal mb-1">Email Address</label>
                  <input type="email" name="email" value={formData.email} onChange={handleInputChange} className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-strawberry/50" />
                </div>
              </div>
            </div>

            {/* Step 2: Delivery Location */}
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-brand-rose/20">
              <h2 className="font-heading font-semibold text-xl text-brand-brown mb-6 flex items-center">
                <span className="w-8 h-8 rounded-full bg-brand-blush text-brand-strawberry flex items-center justify-center mr-3 text-sm">2</span>
                Delivery Location
              </h2>

              {/* Manual full address text input */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-brand-charcoal mb-1">
                  1. Your Exact Delivery Address * <span className="text-brand-charcoal/50 font-normal">(type manually)</span>
                </label>
                <input
                  type="text"
                  placeholder='e.g. 106/2 Bithale Pahalagama Sudukanda, Abbepussa'
                  value={manualAddress}
                  onChange={(e) => {
                    setManualAddress(e.target.value);
                    setAddress(e.target.value);
                  }}
                  className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-strawberry/50"
                />
                <p className="text-xs text-brand-charcoal/60 mt-1 ml-1">
                  You can type any address — house number, road, area, city.
                </p>
              </div>

              {/* Map Location Section */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-brand-charcoal mb-2">
                  2. Pin your location on the map <span className="text-brand-charcoal/50 font-normal">(for delivery fee calculation)</span>
                </label>
                
                {/* Search box to move map */}
                <div className="relative mb-3">
                  <input
                    type="text"
                    placeholder="Search city, town or area to jump map..."
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); setShowSuggestions(true); }}
                    onFocus={() => setShowSuggestions(true)}
                    className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-strawberry/50"
                    onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }}
                  />
                  <Search size={18} className="absolute left-3.5 top-3 text-brand-charcoal/50" />
                  {isSearching && (
                    <div className="absolute right-3.5 top-3">
                      <Loader size={16} className="animate-spin text-brand-strawberry" />
                    </div>
                  )}

                  {showSuggestions && searchQuery.length >= 3 && !isSearching && suggestions.length === 0 && (
                    <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg p-4 text-sm text-brand-charcoal/60 text-center">
                      No results found. Try a different name or pan the map manually.
                    </div>
                  )}

                  {showSuggestions && suggestions.length > 0 && (
                    <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                      {suggestions.map((place, idx) => (
                        <div
                          key={idx}
                          className="px-4 py-3 hover:bg-brand-blush/20 cursor-pointer text-sm text-brand-charcoal border-b border-gray-50 last:border-0 flex items-start"
                          onClick={() => selectAddress(place)}
                        >
                          <MapPin size={16} className="text-brand-strawberry mr-2 mt-0.5 flex-shrink-0" />
                          <div>
                            <span className="block font-medium">{place.display_name.split(',')[0]}</span>
                            <span className="block text-xs text-brand-charcoal/60 mt-0.5">{place.display_name.split(',').slice(1).join(',')}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* GPS button */}
                <button
                  type="button"
                  onClick={handleUseMyLocation}
                  className="mb-3 flex items-center gap-2 text-sm text-brand-strawberry font-medium hover:underline ml-1"
                >
                  <Navigation size={15} /> Use my current location
                </button>

                {/* Interactive map */}
                <div className="rounded-2xl overflow-hidden border border-brand-rose/20 shadow-sm relative">
                  {isReverseGeocoding && (
                    <div className="absolute inset-0 z-10 bg-white/70 flex items-center justify-center rounded-2xl">
                      <Loader size={24} className="animate-spin text-brand-strawberry" />
                    </div>
                  )}
                  <Suspense fallback={
                    <div className="h-[300px] bg-brand-softwhite flex items-center justify-center rounded-2xl">
                      <Loader size={22} className="animate-spin text-brand-strawberry" />
                    </div>
                  }>
                    <LocationPicker
                      position={mapPosition}
                      onLocationChange={handleMapLocationChange}
                    />
                  </Suspense>
                </div>
                <p className="text-xs text-brand-charcoal/60 mt-2 ml-1 flex items-center gap-1 mb-5">
                  <MapPin size={12} className="text-brand-strawberry" />
                  Click anywhere on the map or drag the pin to set your exact delivery location.
                </p>
              </div>

              {/* Delivery calculation result */}
              {location && distance !== null && (
                <div className="bg-brand-blush/30 rounded-xl p-4 mb-6 border border-brand-rose/30">
                  <h4 className="font-medium text-brand-brown mb-2 text-sm">Delivery Calculation</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-brand-charcoal/60 block">Distance:</span>
                      <span className="font-semibold text-brand-brown">{distance.toFixed(1)} km</span>
                    </div>
                    <div>
                      <span className="text-brand-charcoal/60 block">Delivery Fee:</span>
                      <span className="font-semibold text-brand-brown">
                        {deliveryFee === 'external' ? 'External Service' : formatCurrency(deliveryFee as number)}
                      </span>
                    </div>
                  </div>

                  {deliveryFee === 'external' && (
                    <div className="mt-4 bg-amber-50 border border-amber-200 rounded-lg p-3">
                      <p className="text-sm text-amber-800 flex items-start">
                        <AlertCircle size={16} className="mr-2 flex-shrink-0 mt-0.5" />
                        <span>Your location is outside our standard 15km delivery area. Delivery will need to be arranged separately.</span>
                      </p>
                      <div className="mt-3 flex gap-3">
                        <label className="flex items-center text-sm cursor-pointer bg-white px-3 py-2 rounded border border-amber-200 w-1/2">
                          <input type="radio" name="externalDelivery" checked={deliveryMethod === 'uber'} onChange={() => setDeliveryMethod('uber')} className="mr-2 text-brand-strawberry focus:ring-brand-strawberry"/> Uber
                        </label>
                        <label className="flex items-center text-sm cursor-pointer bg-white px-3 py-2 rounded border border-amber-200 w-1/2">
                          <input type="radio" name="externalDelivery" checked={deliveryMethod === 'pickme'} onChange={() => setDeliveryMethod('pickme')} className="mr-2 text-brand-strawberry focus:ring-brand-strawberry"/> PickMe
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-brand-charcoal mb-1">Additional Delivery Notes (Optional)</label>
                <textarea name="addressNotes" value={formData.addressNotes} onChange={handleInputChange} placeholder="e.g. Near the supermarket, blue gate..." rows={3} className="w-full bg-brand-softwhite border border-brand-rose/40 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-strawberry/50"></textarea>
              </div>
            </div>

            {/* Step 3: Payment */}
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-brand-rose/20">
              <h2 className="font-heading font-semibold text-xl text-brand-brown mb-6 flex items-center">
                <span className="w-8 h-8 rounded-full bg-brand-blush text-brand-strawberry flex items-center justify-center mr-3 text-sm">3</span>
                Payment Method
              </h2>
              <div className="space-y-4">
                <label className={`block border rounded-xl p-4 cursor-pointer transition-colors ${paymentMethod === 'online' ? 'border-brand-strawberry bg-brand-blush/10 shadow-sm' : 'border-gray-200 hover:border-brand-rose'}`}>
                  <div className="flex items-center">
                    <input type="radio" name="payment" value="online" checked={paymentMethod === 'online'} onChange={() => setPaymentMethod('online')} className="w-4 h-4 text-brand-strawberry focus:ring-brand-strawberry" />
                    <CreditCard size={20} className="ml-3 mr-3 text-brand-charcoal" />
                    <div>
                      <span className="block font-medium text-brand-brown">Online Payment</span>
                      <span className="text-xs text-brand-charcoal/60">Pay securely via Credit/Debit Card</span>
                    </div>
                  </div>
                  {paymentMethod === 'online' && (
                    <div className="mt-4 ml-7 bg-brand-softwhite p-3 rounded-lg border border-brand-rose/20 text-xs text-brand-charcoal/70 flex items-start">
                      <AlertCircle size={14} className="mr-1.5 mt-0.5 text-brand-strawberry flex-shrink-0" />
                      This is a simulated demo payment. No real card is required.
                    </div>
                  )}
                </label>

                <label className={`block border rounded-xl p-4 transition-colors ${
                  distance && distance > DELIVERY_CONFIG.maxCodDistanceKm
                    ? 'border-gray-100 bg-gray-50 opacity-60 cursor-not-allowed'
                    : paymentMethod === 'cod'
                      ? 'border-brand-strawberry bg-brand-blush/10 shadow-sm cursor-pointer'
                      : 'border-gray-200 hover:border-brand-rose cursor-pointer'
                }`}>
                  <div className="flex items-center">
                    <input
                      type="radio"
                      name="payment"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      disabled={distance !== null && distance > DELIVERY_CONFIG.maxCodDistanceKm}
                      className="w-4 h-4 text-brand-strawberry focus:ring-brand-strawberry disabled:opacity-50"
                    />
                    <Banknote size={20} className="ml-3 mr-3 text-brand-charcoal" />
                    <div>
                      <span className="block font-medium text-brand-brown">Cash on Delivery</span>
                      <span className="text-xs text-brand-charcoal/60">Pay when your sweet box arrives</span>
                    </div>
                  </div>
                  {distance !== null && distance > DELIVERY_CONFIG.maxCodDistanceKm && (
                    <div className="mt-2 ml-7 text-xs text-red-500 font-medium">
                      Unavailable for locations beyond 15km.
                    </div>
                  )}
                </label>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 text-sm flex items-start">
                <AlertCircle size={18} className="mr-2 flex-shrink-0 mt-0.5" />
                {error}
              </div>
            )}

          </div>

          {/* Sidebar Summary */}
          <div className="w-full lg:w-[400px] flex-shrink-0">
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-brand-rose/20 sticky top-28">
              <h3 className="font-heading font-semibold text-xl text-brand-brown mb-4 border-b border-brand-rose/20 pb-4">Order Summary</h3>

              <div className="space-y-4 mb-6">
                {cart.map(item => (
                  <div key={item.id} className="flex gap-3 text-sm border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                      <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                      <span className="absolute -top-1 -right-1 bg-brand-charcoal text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold z-10">{item.quantity}</span>
                    </div>
                    <div className="flex-grow">
                      <p className="font-medium text-brand-brown line-clamp-1">{item.product.name}</p>
                      <p className="text-brand-charcoal/60 text-xs">{item.selectedSize}</p>
                    </div>
                    <div className="font-medium text-brand-brown whitespace-nowrap">
                      {formatCurrency(item.product.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 mb-6 text-brand-charcoal text-sm border-t border-brand-rose/20 pt-4">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-medium">{formatCurrency(cartTotal)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Delivery</span>
                  <span className="font-medium">
                    {deliveryFee === null
                      ? <span className="text-xs text-brand-charcoal/50 italic">Select address</span>
                      : deliveryFee === 'external'
                        ? <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded">TBC via {deliveryMethod === 'pickme' ? 'PickMe' : 'Uber'}</span>
                        : formatCurrency(deliveryFee)
                    }
                  </span>
                </div>
              </div>

              <div className="border-t border-brand-rose/20 pt-4 mb-8">
                <div className="flex justify-between items-end">
                  <span className="font-medium text-brand-brown">Total</span>
                  <span className="font-bold text-2xl text-brand-brown">
                    {deliveryFee === 'external' ? formatCurrency(cartTotal) + ' +' : formatCurrency(totalAmount)}
                  </span>
                </div>
                {deliveryFee === 'external' && (
                  <p className="text-xs text-right text-brand-charcoal/60 mt-1">+ Delivery charge to be paid to driver</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full bg-brand-strawberry text-white rounded-full py-4 font-semibold hover:bg-brand-brown transition-all shadow-lg shadow-brand-strawberry/20 flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <><Loader size={18} className="animate-spin mr-2" /> Processing...</>
                ) : (
                  'Place Order'
                )}
              </button>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
};

export default Checkout;
