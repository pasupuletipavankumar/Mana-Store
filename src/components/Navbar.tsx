import React, { useState } from 'react';
import { useApp } from '../context/AppContext.js';
import { api } from '../lib/api.js';
import { Product } from '../types.js';
import {
  ShoppingBag,
  Heart,
  User,
  Bell,
  Search,
  X,
  Plus,
  Minus,
  ArrowRight,
  LogOut,
  Sparkles,
  QrCode,
  Tag,
  Phone
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    user,
    token,
    cart,
    wishlist,
    notifications,
    products,
    categories,
    login,
    sendOtp,
    loginWithOtp,
    register,
    logout,
    updateCartQuantity,
    removeFromCart,
    placeOrder,
    coupons,
    theme,
    toggleTheme,
    showToast,
    refreshCatalog,
    markNotificationRead,
    isStoreOpen,
    shopkeepers
  } = useApp();

  // Dialog triggers
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authTab, setAuthTab] = useState<'login' | 'register' | 'otp'>('login');
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  // Auth form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [selectedRole, setSelectedRole] = useState('customer');

  // Search states
  const [searchTerm, setSearchTerm] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Cart checkout states
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponCode, setCouponCode] = useState('');
  const [checkoutNotes, setCheckoutNotes] = useState('');
  const [checkoutStep, setCheckoutStep] = useState<'review' | 'payment' | 'completed'>('review');
  const [paymentMethod, setPaymentMethod] = useState<'GPay' | 'PhonePe' | 'Paytm' | 'BHIM UPI' | 'QR Code'>('QR Code');
  const [generatedPayment, setGeneratedPayment] = useState<any>(null);

  // Shop custom UPI QR codes
  const [activeUpiQrs, setActiveUpiQrs] = useState<any[]>([]);
  const [selectedUpiQrId, setSelectedUpiQrId] = useState<string>('');

  const fetchActiveUpiQrs = async () => {
    try {
      const res = await api.get<any>('/api/shop-upi-qrs');
      const active = (res as any[] || []).filter((q: any) => q.isActive);
      setActiveUpiQrs(active);
      if (active.length > 0) {
        setSelectedUpiQrId(active[0].id);
      }
    } catch (err) {
      console.error('Error fetching active UPI QRs:', err);
    }
  };

  React.useEffect(() => {
    if (showCartDrawer) {
      fetchActiveUpiQrs();
    }
  }, [showCartDrawer]);

  // Filter products on live search input
  const suggestions = searchTerm.trim()
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.brand.toLowerCase().includes(searchTerm.toLowerCase())
      ).slice(0, 5)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    refreshCatalog({ search: searchTerm });
    setShowSuggestions(false);
  };

  const handleSelectSuggestion = (prod: Product) => {
    setSearchTerm(prod.name);
    refreshCatalog({ search: prod.name });
    setShowSuggestions(false);
  };

  // Auth Actions
  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
      setShowAuthModal(false);
      setEmail('');
      setPassword('');
    } catch (_) {}
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register(name, mobile, email, password, selectedRole);
      setShowAuthModal(false);
      setName('');
      setMobile('');
      setEmail('');
      setPassword('');
    } catch (_) {}
  };

  const handleRequestOtp = async () => {
    if (!mobile) {
      showToast('Please specify your mobile number first', 'error');
      return;
    }
    try {
      const res = await sendOtp(mobile);
      setOtpSent(true);
      showToast(`Simulated OTP sent: ${res.otp}`, 'info');
    } catch (_) {}
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await loginWithOtp(mobile, otp);
      setShowAuthModal(false);
      setMobile('');
      setOtp('');
      setOtpSent(false);
    } catch (_) {}
  };

  // Cart Math Calculations
  const cartSubtotal = cart.reduce((sum, item) => {
    const prod = products.find((p) => p.id === item.productId);
    if (!prod) return sum;
    const discountedPrice = Math.round(prod.price * (1 - prod.discount / 100));
    return sum + discountedPrice * item.quantity;
  }, 0);

  const gstCharge = Math.round(cartSubtotal * 0.18); // 18% GST
  const packagingCharge = cartSubtotal > 0 ? 15 : 0; // standard packaging fee
  const couponDiscount = appliedCoupon ? Math.round(cartSubtotal * (appliedCoupon.discountPercent / 100)) : 0;
  const grandTotal = Math.max(0, cartSubtotal + gstCharge + packagingCharge - couponDiscount);

  const handleApplyCoupon = () => {
    const match = coupons.find((c) => c.code.toLowerCase() === couponCode.trim().toLowerCase());
    if (match) {
      if (cartSubtotal >= match.minSpend) {
        setAppliedCoupon(match);
        showToast(`Coupon ${match.code} applied successfully! Saved ₹${Math.round(cartSubtotal * (match.discountPercent / 100))}`, 'success');
        setCouponCode('');
      } else {
        showToast(`Coupon requires a minimum spend of ₹${match.minSpend}`, 'error');
      }
    } else {
      showToast('Invalid coupon code.', 'error');
    }
  };

  // Checkout submit
  const handleProceedToPayment = () => {
    if (cart.length === 0) return;
    setCheckoutStep('payment');
  };

  const handlePlaceOrderSubmit = async () => {
    if (cart.length === 0) return;

    const detailedCartItems = cart.map((item) => {
      const prod = products.find((p) => p.id === item.productId);
      return {
        productId: item.productId,
        quantity: item.quantity,
        price: prod ? Math.round(prod.price * (1 - prod.discount / 100)) : 0
      };
    });

    try {
      const res = await placeOrder({
        cartItems: detailedCartItems,
        discount: couponDiscount,
        total: cartSubtotal,
        gst: gstCharge,
        deliveryCharge: packagingCharge,
        grandTotal: grandTotal,
        paymentMethod: paymentMethod,
        notes: checkoutNotes,
        shopUpiQrId: selectedUpiQrId
      });

      setGeneratedPayment(res.payment);
      setCheckoutStep('completed');
    } catch (err) {
      // Handled inside AppContext
    }
  };

  const handleCloseCart = () => {
    setShowCartDrawer(false);
    setCheckoutStep('review');
    setAppliedCoupon(null);
    setGeneratedPayment(null);
    setCheckoutNotes('');
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => refreshCatalog()}>
            <div className="w-9 h-9 bg-emerald-600 rounded-lg flex items-center justify-center shadow-md shadow-emerald-600/15">
              <span className="text-white font-black text-lg">M</span>
            </div>
            <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">
              Mana<span className="text-orange-500 font-extrabold">Store</span>
            </h1>
          </div>

          {/* Search bar & Live Suggestions */}
          <form onSubmit={handleSearchSubmit} className="relative flex-grow max-w-md hidden md:block">
            <div className="relative">
              <input
                type="text"
                placeholder="Search premium grains, oils, fresh veggies..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                className="w-full bg-slate-50 dark:bg-slate-850 border-transparent focus:border-emerald-500 text-xs pl-10 pr-4 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-800 focus:ring-1 focus:ring-emerald-500 transition-all outline-hidden"
              />
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            </div>

            {/* Suggestions Overlay */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-2xl rounded-2xl overflow-hidden z-50">
                {suggestions.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => handleSelectSuggestion(p)}
                    className="flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-700/30 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-200 border-b border-slate-50 dark:border-slate-800 last:border-none"
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 object-contain bg-slate-50 p-0.5 rounded-md"
                    />
                    <div>
                      <span>{p.name}</span>
                      <span className="text-[10px] text-gray-400 font-medium block">{p.brand}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </form>

          {/* User Controls panel */}
          <div className="flex items-center gap-3">
            

            {/* Notifications Panel with dropdown overlay */}
            {token && (
              <div className="relative">
                <button
                  onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                  className="p-2 text-gray-500 hover:text-emerald-600 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl transition-all relative"
                  aria-label="View notifications"
                >
                  <Bell className="w-4 h-4" />
                  {notifications.filter((n) => !n.isRead).length > 0 && (
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                  )}
                </button>

                {showNotifDropdown && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-2xl rounded-2xl p-4 z-50 animate-fade-in max-h-[300px] overflow-y-auto">
                    <div className="flex justify-between items-center pb-2 border-b mb-3 border-gray-50 dark:border-gray-800">
                      <span className="text-xs font-bold text-gray-800 dark:text-gray-100">Inbox Alerts</span>
                      <button
                        onClick={() => setShowNotifDropdown(false)}
                        className="text-[10px] text-gray-400 hover:text-gray-600"
                      >
                        Close
                      </button>
                    </div>
                    {notifications.length === 0 ? (
                      <p className="text-xs text-gray-500 text-center py-4">Inbox is clean!</p>
                    ) : (
                      <div className="flex flex-col gap-2.5">
                        {notifications.slice(0, 4).map((n) => (
                          <div
                            key={n.id}
                            onClick={() => {
                              markNotificationRead(n.id);
                              setShowNotifDropdown(false);
                            }}
                            className={`p-2.5 rounded-xl border text-[11px] leading-relaxed cursor-pointer hover:bg-gray-50/50 ${
                              n.isRead
                                ? 'border-gray-50 text-gray-400'
                                : 'border-emerald-100 bg-emerald-50/20 text-gray-800 dark:text-gray-200'
                            }`}
                          >
                            {n.message}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Shopping Cart Button */}
            {token && (
              <button
                onClick={() => setShowCartDrawer(true)}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100/80 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 font-bold text-xs shadow-xs hover:shadow-md transition-all relative"
                aria-label="Open Cart"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline">₹{cartSubtotal}</span>
                {cart.length > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-emerald-600 text-white font-black h-5 w-5 rounded-full flex items-center justify-center text-[10px]">
                    {cart.reduce((sum, i) => sum + i.quantity, 0)}
                  </span>
                )}
              </button>
            )}

            {/* Auth action or logout */}
            {token ? (
              <button
                onClick={logout}
                className="flex items-center justify-center p-2 text-gray-500 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                aria-label="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            ) : (
              <button
                id="sign-in-nav-btn"
                onClick={() => {
                  setAuthTab('login');
                  setShowAuthModal(true);
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-600/10 flex items-center gap-1.5"
              >
                <User className="w-4 h-4" /> Sign In
              </button>
            )}

          </div>
        </div>
      </header>

      {/* Auth Modal Overlay */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-sm w-full p-6 border border-gray-100 dark:border-gray-700/60 relative">
            <button
              onClick={() => {
                setShowAuthModal(false);
                setOtpSent(false);
              }}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              aria-label="Close authentication modal"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header selection tabs */}
            <div className="flex border-b border-gray-100 dark:border-gray-700 mb-6">
              <button
                onClick={() => {
                  setAuthTab('login');
                  setOtpSent(false);
                }}
                className={`flex-1 pb-3 text-xs font-bold border-b-2 text-center transition-colors ${
                  authTab === 'login'
                    ? 'border-emerald-600 text-emerald-600'
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                Password Sign In
              </button>
              <button
                onClick={() => {
                  setAuthTab('otp');
                  setOtpSent(false);
                }}
                className={`flex-1 pb-3 text-xs font-bold border-b-2 text-center transition-colors ${
                  authTab === 'otp'
                    ? 'border-emerald-600 text-emerald-600'
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                OTP Sign In
              </button>
              <button
                onClick={() => {
                  setAuthTab('register');
                  setOtpSent(false);
                }}
                className={`flex-1 pb-3 text-xs font-bold border-b-2 text-center transition-colors ${
                  authTab === 'register'
                    ? 'border-emerald-600 text-emerald-600'
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                Join Store
              </button>
            </div>

            {/* Login Tab */}
            {authTab === 'login' && (
              <form onSubmit={handlePasswordLogin} className="flex flex-col gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. customer@manastore.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-transparent focus:border-emerald-500 text-xs px-3 py-2.5 rounded-xl outline-hidden focus:ring-1 focus:ring-emerald-500 transition-all dark:text-gray-100"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Secret Password
                  </label>
                  <input
                    type="password"
                    placeholder="Your Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-transparent focus:border-emerald-500 text-xs px-3 py-2.5 rounded-xl outline-hidden focus:ring-1 focus:ring-emerald-500 transition-all dark:text-gray-100"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-3 rounded-xl transition-all shadow-md mt-2"
                >
                  Sign In Account
                </button>
              </form>
            )}

            {/* OTP Tab */}
            {authTab === 'otp' && (
              <div className="flex flex-col gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Mobile Number
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="tel"
                      placeholder="e.g. 1234567890"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      className="flex-grow bg-gray-50 dark:bg-gray-900 border border-transparent focus:border-emerald-500 text-xs px-3 py-2.5 rounded-xl outline-hidden dark:text-gray-100"
                      disabled={otpSent}
                    />
                    {!otpSent && (
                      <button
                        type="button"
                        onClick={handleRequestOtp}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-2 rounded-xl"
                      >
                        Send OTP
                      </button>
                    )}
                  </div>
                </div>

                {otpSent && (
                  <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                        6-Digit verification Code
                      </label>
                      <input
                        type="text"
                        placeholder="Enter simulated code"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        className="w-full bg-gray-50 dark:bg-gray-900 border border-transparent focus:border-emerald-500 text-xs px-3 py-2.5 rounded-xl outline-hidden dark:text-gray-100 text-center tracking-widest font-mono font-bold"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-3 rounded-xl transition-all shadow-md"
                    >
                      Verify & Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => setOtpSent(false)}
                      className="text-xs text-gray-400 hover:underline text-center"
                    >
                      Change Number
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Register Tab */}
            {authTab === 'register' && (
              <form onSubmit={handleRegister} className="flex flex-col gap-3.5">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Pavan Kumar"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-transparent focus:border-emerald-500 text-xs px-3 py-2 rounded-xl outline-hidden dark:text-gray-100"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    placeholder="e.g. 1234567890"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-transparent focus:border-emerald-500 text-xs px-3 py-2 rounded-xl outline-hidden dark:text-gray-100"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. pavan@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-transparent focus:border-emerald-500 text-xs px-3 py-2 rounded-xl outline-hidden dark:text-gray-100"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Create Password
                  </label>
                  <input
                    type="password"
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-transparent focus:border-emerald-500 text-xs px-3 py-2.5 rounded-xl outline-hidden dark:text-gray-100"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Role Category
                  </label>
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-transparent focus:border-emerald-500 text-xs px-3 py-2 rounded-xl outline-hidden dark:text-gray-100"
                  >
                    <option value="customer">Customer Account</option>
                    <option value="shopkeeper">Shopkeeper Account</option>
                    <option value="admin">Admin Account</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-3 rounded-xl transition-all shadow-md mt-2"
                >
                  Create Account
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Cart Drawer Slide-out Sheet */}
      {showCartDrawer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-gray-900 max-w-md w-full h-full flex flex-col p-6 shadow-2xl relative border-l border-gray-100 dark:border-gray-800 animate-fade-in">
            <button
              onClick={handleCloseCart}
              className="absolute top-5 left-5 text-gray-400 hover:text-gray-600"
              aria-label="Close Shopping Cart"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-gray-800 dark:text-gray-100 text-center mb-6">
              Shopping Queue Bag
            </h3>

            {/* CART STEP 1: REVIEW */}
            {checkoutStep === 'review' && (
              <>
                {cart.length === 0 ? (
                  <div className="flex-grow flex flex-col items-center justify-center gap-2">
                    <ShoppingBag className="w-16 h-16 text-gray-300 animate-bounce" />
                    <p className="text-xs text-gray-500">Your basket is empty. Browse store products.</p>
                  </div>
                ) : (
                  <>
                    <div className="flex-grow overflow-y-auto flex flex-col gap-4 pr-1">
                      {cart.map((item) => {
                        const prod = products.find((p) => p.id === item.productId);
                        if (!prod) return null;
                        const discountedPrice = Math.round(prod.price * (1 - prod.discount / 100));

                        return (
                          <div
                            key={item.id}
                            className="flex items-center gap-4 pb-3 border-b border-gray-100 dark:border-gray-800/60"
                          >
                            <img
                              src={prod.image}
                              alt={prod.name}
                              referrerPolicy="no-referrer"
                              className="w-12 h-12 object-contain bg-gray-50 p-1 rounded-lg"
                            />
                            <div className="flex-grow min-w-0">
                              <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200 truncate">
                                {prod.name}
                              </h4>
                              <p className="text-[10px] text-gray-400">Unit: {prod.unit}</p>
                              <div className="text-xs font-bold text-emerald-600 mt-1">₹{discountedPrice}</div>
                            </div>
                            {/* Quantity Controls */}
                            <div className="flex items-center border rounded-lg h-7">
                              <button
                                onClick={() => {
                                  if (item.quantity === 1) removeFromCart(prod.id);
                                  else updateCartQuantity(prod.id, item.quantity - 1);
                                }}
                                className="px-1.5 text-emerald-600"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="px-1.5 text-xs font-bold text-gray-700 dark:text-gray-300">{item.quantity}</span>
                              <button
                                onClick={() => updateCartQuantity(prod.id, item.quantity + 1)}
                                className="px-1.5 text-emerald-600"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Checkout Billing panel */}
                    <div className="border-t border-gray-100 dark:border-gray-800 pt-4 flex flex-col gap-3 text-xs">
                      {/* Summary Pricing math */}
                      <div className="flex flex-col gap-2 bg-gray-50 dark:bg-gray-900/40 p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
                        <div className="flex justify-between text-gray-500">
                          <span>Items Total:</span>
                          <span>₹{cartSubtotal}</span>
                        </div>
                        {appliedCoupon && (
                          <div className="flex justify-between text-emerald-600 font-semibold">
                            <span>Festival Savings:</span>
                            <span>-₹{couponDiscount}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-gray-500">
                          <span>GST Taxes (18%):</span>
                          <span>₹{gstCharge}</span>
                        </div>
                        <div className="flex justify-between text-gray-500">
                          <span>Packaging & Carry Fee:</span>
                          <span>₹{packagingCharge}</span>
                        </div>
                        <div className="flex justify-between font-bold text-sm text-gray-800 dark:text-gray-200 border-t pt-2 mt-1">
                          <span>Grand Total:</span>
                          <span className="text-emerald-600">₹{grandTotal}</span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                          Packing Notes
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. pack fruits separately, eco-bags only"
                          value={checkoutNotes}
                          onChange={(e) => setCheckoutNotes(e.target.value)}
                          className="w-full bg-gray-50 dark:bg-gray-800 border border-transparent focus:border-emerald-500 text-xs px-3 py-2 rounded-xl"
                        />
                      </div>

                      {isStoreOpen ? (
                        <button
                          onClick={handleProceedToPayment}
                          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-3.5 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-md mt-2"
                        >
                          Proceed To Payment <ArrowRight className="w-4 h-4" />
                        </button>
                      ) : (
                        <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 p-3.5 rounded-xl text-center flex flex-col gap-1.5 mt-2">
                          <span className="text-[11px] font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wide">
                            Ordering Closed Temporarily
                          </span>
                          <p className="text-[10px] text-gray-500">
                            The merchant has paused new orders or is currently away. You can browse products, but checkout is disabled.
                          </p>
                          {shopkeepers.length > 0 && (
                            <div className="border-t border-rose-100 dark:border-rose-900/30 pt-1.5 mt-1 text-[10px] text-gray-600 dark:text-gray-300 font-bold">
                              Call Shopkeeper: {shopkeepers[0].mobile}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </>
            )}

            {/* CART STEP 2: PAYMENT METHOD SELECTION */}
            {checkoutStep === 'payment' && (
              <div className="flex-grow flex flex-col justify-between">
                <div className="flex flex-col gap-4">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wide">Select Payment Portal</h4>
                  
                  {/* UPI selection tabs */}
                  <div className="grid grid-cols-2 gap-3 mt-2">
                    {[
                      { name: 'QR Code', logo: '📱' },
                      { name: 'GPay', logo: '💳' },
                      { name: 'PhonePe', logo: '💸' },
                      { name: 'Paytm', logo: '💰' },
                      { name: 'BHIM UPI', logo: '🏦' }
                    ].map((method) => (
                      <button
                        key={method.name}
                        onClick={() => setPaymentMethod(method.name as any)}
                        className={`p-4 border rounded-2xl text-left text-xs font-bold flex items-center gap-2.5 transition-all ${
                          paymentMethod === method.name
                            ? 'border-emerald-600 bg-emerald-50/30 text-emerald-800'
                            : 'border-gray-100 hover:border-gray-200 text-gray-600'
                        }`}
                      >
                        <span>{method.logo}</span>
                        {method.name}
                      </button>
                    ))}
                  </div>

                  {/* Custom UPI Routing Selector */}
                  {activeUpiQrs.length > 0 && (
                    <div className="flex flex-col gap-2 mt-4 bg-emerald-50/20 dark:bg-emerald-950/5 border border-emerald-100/50 dark:border-emerald-900/20 p-3 rounded-2xl">
                      <span className="text-[10px] font-black text-emerald-800 dark:text-emerald-400 uppercase tracking-wide">
                        Choose Merchant UPI Route (Server Redundancy)
                      </span>
                      <p className="text-[10px] text-gray-500">
                        In case of merchant gateway failures, select a redundant merchant account to direct your money securely:
                      </p>
                      <div className="flex flex-col gap-1.5 mt-1">
                        {activeUpiQrs.map((qr) => (
                          <label
                            key={qr.id}
                            className={`flex items-center justify-between p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                              selectedUpiQrId === qr.id
                                ? 'border-emerald-600 bg-white dark:bg-gray-800 shadow-xs'
                                : 'border-gray-100 bg-white/40 dark:bg-gray-800/10 hover:bg-white/60 dark:hover:bg-gray-800/20 text-gray-600'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <input
                                type="radio"
                                name="selectedUpiRoute"
                                checked={selectedUpiQrId === qr.id}
                                onChange={() => setSelectedUpiQrId(qr.id)}
                                className="text-emerald-600 focus:ring-emerald-500 h-3 w-3"
                              />
                              <div className="min-w-0">
                                <span className="font-bold block truncate max-w-[150px]">{qr.name}</span>
                                <span className="text-[9px] font-mono text-gray-400 block truncate max-w-[150px]">{qr.upiId}</span>
                              </div>
                            </div>
                            {qr.qrImage ? (
                              <span className="text-[9px] text-emerald-600 font-bold bg-emerald-100/60 px-1.5 py-0.5 rounded-full uppercase">
                                QR Copy
                              </span>
                            ) : (
                              <span className="text-[9px] text-blue-600 font-bold bg-blue-100/60 px-1.5 py-0.5 rounded-full uppercase">
                                Auto VPA
                              </span>
                            )}
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Summary of charges */}
                  <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 mt-4 text-xs flex justify-between items-center">
                    <span className="font-semibold text-gray-500">Payable Grand Total:</span>
                    <span className="text-base font-black text-emerald-700">₹{grandTotal}</span>
                  </div>
                </div>

                <div className="flex gap-2 text-xs">
                  <button
                    onClick={() => setCheckoutStep('review')}
                    className="flex-1 py-3 border border-gray-200 rounded-xl font-bold text-gray-500"
                  >
                    Back Review
                  </button>
                  <button
                    onClick={handlePlaceOrderSubmit}
                    className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold"
                  >
                    Pay & Placed
                  </button>
                </div>
              </div>
            )}

            {/* CART STEP 3: QR CODE PAYMENT GENERATED */}
            {checkoutStep === 'completed' && generatedPayment && (
              <div className="flex-grow flex flex-col items-center justify-between">
                <div className="flex flex-col items-center text-center gap-4 mt-4 w-full">
                  <Sparkles className="w-12 h-12 text-amber-500 animate-spin" />
                  <h4 className="font-bold text-gray-800 text-sm">Dynamic UPI Payment QR Code</h4>
                  <p className="text-[11px] text-gray-500 leading-relaxed max-w-xs">
                    Please scan the dynamic UPI QR Code using Google Pay, PhonePe, or Paytm to complete the online queue ticket placement instantly.
                  </p>

                  {/* QR Image */}
                  <div className="bg-white border border-gray-100 p-4 rounded-3xl shadow-xl mt-2 flex flex-col items-center justify-center w-full max-w-[245px]">
                    {generatedPayment.upiQrImage ? (
                      <div className="flex flex-col items-center gap-2">
                        <img
                          src={generatedPayment.upiQrImage}
                          alt="Merchant QR"
                          className="w-44 h-44 object-contain rounded-xl"
                        />
                        <span className="text-[9px] font-black uppercase text-amber-600 bg-amber-50 dark:bg-amber-950/20 px-2 py-0.5 rounded-md border border-amber-200/50">
                          Backup Standee Copy
                        </span>
                      </div>
                    ) : (
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                          generatedPayment.qrCode
                        )}`}
                        alt="UPI QR Code"
                        className="w-44 h-44 object-contain"
                      />
                    )}
                    <div className="flex items-center gap-1.5 mt-3 text-emerald-600 font-bold text-[10px] uppercase tracking-wider">
                      <QrCode className="w-4 h-4" /> Scan for ₹{grandTotal}
                    </div>
                  </div>

                  <span className="text-[10px] font-mono text-gray-400 mt-2 block">
                    Txn ID: {generatedPayment.transactionId}
                  </span>

                  {/* Shopkeeper Safety Contact Information */}
                  {shopkeepers.length > 0 && (
                    <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-150 dark:border-emerald-900/30 rounded-2xl p-3 w-full max-w-xs mt-3 flex items-center gap-3">
                      <div className="bg-emerald-100 dark:bg-emerald-900/40 p-2 rounded-xl text-emerald-600 dark:text-emerald-400">
                        <Phone className="w-5 h-5" />
                      </div>
                      <div className="text-left">
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                          Safety Support Contact
                        </span>
                        <p className="text-xs font-extrabold text-gray-800 dark:text-gray-100">
                          {shopkeepers[0].name}
                        </p>
                        <p className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                          {shopkeepers[0].mobile}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  onClick={handleCloseCart}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-3.5 rounded-xl transition-all shadow-md"
                >
                  Track Order Queue Status
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
