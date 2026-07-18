import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext.js';
import { Navbar } from './components/Navbar.js';
import { Footer } from './components/Footer.js';
import { HeroBanner } from './components/HeroBanner.js';
import { ProductCard } from './components/ProductCard.js';
import { SupportChat } from './components/SupportChat.js';
import { ToastContainer } from './components/ToastContainer.js';
import { SimulatedSmsBanner } from './components/SimulatedSmsBanner.js';
import { CustomerDashboard } from './components/CustomerDashboard.js';
import { ShopkeeperDashboard } from './components/ShopkeeperDashboard.js';
import { AdminDashboard } from './components/AdminDashboard.js';
import {
  Apple,
  Grid,
  TrendingUp,
  Tag,
  Star,
  Filter,
  ArrowUpDown,
  BookOpen,
  CheckCircle,
  HelpCircle,
  Shield,
  Layers,
  ChevronLeft,
  ChevronRight,
  Package,
  Sparkles,
  AlertTriangle
} from 'lucide-react';

// Specific high quality category image URL mapping
const categoryImageMap: Record<string, string> = {
  'cat-1': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=120&auto=format&fit=crop&q=80', // Rice
  'cat-2': 'https://images.unsplash.com/photo-1547514701-42782101795e?w=120&auto=format&fit=crop&q=80', // Pulses
  'cat-3': 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=120&auto=format&fit=crop&q=80', // Cooking Oils
  'cat-4': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=120&auto=format&fit=crop&q=80', // Flour
  'cat-5': 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=120&auto=format&fit=crop&q=80', // Dairy
  'cat-6': 'https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?w=120&auto=format&fit=crop&q=80', // Fruits
  'cat-7': 'https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?w=120&auto=format&fit=crop&q=80', // Vegetables
  'cat-8': 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=120&auto=format&fit=crop&q=80', // Snacks
  'cat-9': 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=120&auto=format&fit=crop&q=80', // Soft Drinks
  'cat-10': 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=120&auto=format&fit=crop&q=80', // Biscuits & Chocolates
  'cat-11': 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=120&auto=format&fit=crop&q=80', // Cleaning & Detergents
  'cat-12': 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=120&auto=format&fit=crop&q=80', // Personal Care
  'cat-13': 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=120&auto=format&fit=crop&q=80'  // Dry Fruits & Spices
};

// Fallback search based on name for newly added/custom categories
const getCategoryImage = (catId: string, catName: string) => {
  if (categoryImageMap[catId]) return categoryImageMap[catId];
  
  const nameLower = catName.toLowerCase();
  if (nameLower.includes('rice') || nameLower.includes('grain')) {
    return categoryImageMap['cat-1'];
  } else if (nameLower.includes('pulse') || nameLower.includes('bean') || nameLower.includes('dal')) {
    return categoryImageMap['cat-2'];
  } else if (nameLower.includes('oil') || nameLower.includes('ghee')) {
    return categoryImageMap['cat-3'];
  } else if (nameLower.includes('flour') || nameLower.includes('atta') || nameLower.includes('powder')) {
    return categoryImageMap['cat-4'];
  } else if (nameLower.includes('milk') || nameLower.includes('dairy') || nameLower.includes('cheese') || nameLower.includes('paneer')) {
    return categoryImageMap['cat-5'];
  } else if (nameLower.includes('fruit') || nameLower.includes('apple') || nameLower.includes('banana')) {
    return categoryImageMap['cat-6'];
  } else if (nameLower.includes('veg') || nameLower.includes('onion') || nameLower.includes('potato')) {
    return categoryImageMap['cat-7'];
  } else if (nameLower.includes('snack') || nameLower.includes('chip') || nameLower.includes('namkeen')) {
    return categoryImageMap['cat-8'];
  } else if (nameLower.includes('drink') || nameLower.includes('juice') || nameLower.includes('cola') || nameLower.includes('soda')) {
    return categoryImageMap['cat-9'];
  } else if (nameLower.includes('biscuit') || nameLower.includes('chocolate') || nameLower.includes('cookie') || nameLower.includes('sweet')) {
    return categoryImageMap['cat-10'];
  } else if (nameLower.includes('clean') || nameLower.includes('detergent') || nameLower.includes('soap')) {
    return categoryImageMap['cat-11'];
  } else if (nameLower.includes('shampoo') || nameLower.includes('lotion') || nameLower.includes('care')) {
    return categoryImageMap['cat-12'];
  } else if (nameLower.includes('spice') || nameLower.includes('masala') || nameLower.includes('dry')) {
    return categoryImageMap['cat-13'];
  }
  
  return 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=120&auto=format&fit=crop&q=80';
};

// Main App Layout container
const StorefrontLayout: React.FC = () => {
  const { user, products, categories, refreshCatalog, isLoaded, isStoreOpen, shopkeepers } = useApp();

  // Selected filters
  const [selectedCatId, setSelectedCatId] = useState<string>('');
  const [selectedBrand, setSelectedBrand] = useState<string>('');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [minRating, setMinRating] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('latest');

  // Toggle storefront vs dashboard
  const [viewMode, setViewMode] = useState<'storefront' | 'dashboard'>('storefront');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const handleCategoryClick = (catId: string) => {
    const nextCat = selectedCatId === catId ? '' : catId;
    setSelectedCatId(nextCat);
    refreshCatalog({
      categoryId: nextCat,
      brand: selectedBrand,
      minPrice,
      maxPrice,
      minRating,
      sortBy
    });
    setCurrentPage(1);
  };

  const handleApplyFilters = () => {
    refreshCatalog({
      categoryId: selectedCatId,
      brand: selectedBrand,
      minPrice,
      maxPrice,
      minRating,
      sortBy
    });
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setSelectedCatId('');
    setSelectedBrand('');
    setMinPrice('');
    setMaxPrice('');
    setMinRating('');
    setSortBy('latest');
    refreshCatalog();
    setCurrentPage(1);
  };

  // Extract unique brands
  const brandsList = Array.from(new Set(products.map((p) => p.brand)));

  // Calculate Paginated items
  const totalPages = Math.ceil(products.length / itemsPerPage);
  const paginatedProducts = products.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);



  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 transition-colors duration-300">
      
      {/* Dynamic Header Toast Alerts */}
      <ToastContainer />
      <SimulatedSmsBanner />

      {/* Main Navbar */}
      <Navbar />

      {/* Store Closure Banner Alert */}
      {!isStoreOpen && (
        <div className="bg-rose-600 text-white py-3 px-4 text-center text-xs font-bold flex items-center justify-center gap-2 shadow-inner">
          <AlertTriangle className="w-4 h-4 shrink-0 animate-pulse text-rose-200" />
          <span>
            The grocery store is currently CLOSED. Checkout is temporarily disabled.
          </span>
          {shopkeepers.length > 0 && (
            <span className="bg-rose-700/50 px-2 py-0.5 rounded-md ml-2 border border-rose-500/20">
              For emergencies or queries, call: {shopkeepers[0].name} ({shopkeepers[0].mobile})
            </span>
          )}
        </div>
      )}

      {/* Role-Based banner alerts and Dashboard Switches */}
      {user && (
        <div className="bg-emerald-500 text-white py-2.5 px-4 text-center text-xs font-semibold flex items-center justify-center gap-3">
          <span>
            Logged in as <strong className="underline">{user.name}</strong> ({user.role === 'admin' ? 'Administrator' : user.role === 'shopkeeper' ? 'Shopkeeper Merchant' : 'Customer Member'})
          </span>
          <button
            onClick={() => setViewMode(viewMode === 'storefront' ? 'dashboard' : 'storefront')}
            className="bg-white/20 hover:bg-white/30 text-white px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all"
          >
            {viewMode === 'storefront' ? 'Open Dashboard Panel' : 'Back to Storefront'}
          </button>
        </div>
      )}

      {/* Primary Container Viewport */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-8 flex-grow w-full">
        {!isLoaded ? (
          /* Loading Skeletons */
          <div className="flex flex-col gap-8 py-12">
            <div className="h-44 bg-gray-200 dark:bg-gray-800 rounded-3xl animate-pulse"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-64 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          </div>
        ) : viewMode === 'dashboard' ? (
          /* DASHBOARD VIEW */
          <div className="animate-fade-in">
            {user?.role === 'customer' && <CustomerDashboard />}
            {user?.role === 'shopkeeper' && <ShopkeeperDashboard />}
            {user?.role === 'admin' && <AdminDashboard />}
          </div>
        ) : (
          /* STOREFRONT VIEW */
          <div className="flex flex-col gap-10 animate-fade-in">
            
            {/* Promo Hero Carousel Banner */}
            <HeroBanner />

            {/* Product Category Filter cards bar */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Grid className="w-5 h-5 text-emerald-600" />
                <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-base">Browse Grocery Categories</h3>
              </div>
              <div className="flex gap-3.5 overflow-x-auto pb-4 pr-1 scrollbar-thin">
                {categories.map((cat) => {
                  const isSelected = selectedCatId === cat.id;
                  const catImg = cat.image || getCategoryImage(cat.id, cat.name);
                  return (
                    <button
                      key={cat.id}
                      onClick={() => handleCategoryClick(cat.id)}
                      className={`flex flex-col items-center p-3.5 rounded-2xl border text-center transition-all cursor-pointer min-w-[96px] max-w-[96px] shrink-0 group ${
                        isSelected
                          ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-500 shadow-xs text-emerald-700 dark:text-emerald-400 ring-2 ring-emerald-500/10 font-bold'
                          : 'bg-white dark:bg-slate-800 border-slate-150 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-xs'
                      }`}
                    >
                      {/* Thumbnail Container */}
                      <div className={`w-14 h-14 rounded-xl overflow-hidden mb-2 shadow-xs border flex items-center justify-center bg-slate-50 dark:bg-slate-900 transition-transform group-hover:scale-105 ${
                        isSelected ? 'border-emerald-200 dark:border-emerald-900/50' : 'border-slate-100 dark:border-slate-700/40'
                      }`}>
                        <img
                          src={catImg}
                          alt={cat.name}
                          className="w-full h-full object-cover select-none"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      
                      {/* Name below */}
                      <span className="text-[10px] font-bold leading-tight tracking-tight line-clamp-2 w-full break-words">
                        {cat.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Catalog filter panels + sorting + cards layout */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              
              {/* Sidebar Filters */}
              <div className="lg:col-span-1 bg-white dark:bg-slate-800 border border-slate-150 dark:border-slate-700/60 p-5 rounded-3xl shadow-xs flex flex-col gap-5 h-fit">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest flex items-center gap-1.5">
                    <Filter className="w-4 h-4 text-emerald-600" /> Catalog Filters
                  </h4>
                  <button
                    onClick={handleClearFilters}
                    className="text-[10px] font-bold text-emerald-600 hover:underline cursor-pointer"
                  >
                    Reset All
                  </button>
                </div>

                {/* Brand select */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                    Brand Category
                  </label>
                  <select
                    value={selectedBrand}
                    onChange={(e) => setSelectedBrand(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-transparent focus:border-emerald-500 text-xs px-3 py-2 rounded-xl focus:outline-hidden dark:text-gray-100"
                  >
                    <option value="">All Brands</option>
                    {brandsList.map((brand) => (
                      <option key={brand} value={brand}>
                        {brand}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price range */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                    Price Range (₹)
                  </label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="number"
                      placeholder="Min"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-gray-900 border border-transparent focus:border-emerald-500 text-xs px-3 py-2 rounded-xl focus:outline-hidden text-center dark:text-gray-100"
                    />
                    <span className="text-gray-300">-</span>
                    <input
                      type="number"
                      placeholder="Max"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-gray-900 border border-transparent focus:border-emerald-500 text-xs px-3 py-2 rounded-xl focus:outline-hidden text-center dark:text-gray-100"
                    />
                  </div>
                </div>

                {/* Sorting options */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                    Sort Catalog By
                  </label>
                  <div className="relative">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-gray-900 border border-transparent focus:border-emerald-500 text-xs px-3 py-2.5 rounded-xl focus:outline-hidden dark:text-gray-100"
                    >
                      <option value="latest">Latest Added</option>
                      <option value="price-asc">Price: Low to High</option>
                      <option value="price-desc">Price: High to Low</option>
                      <option value="rating-desc">Highest Customer Rated</option>
                      <option value="discount-desc">Highest Discount</option>
                    </select>
                  </div>
                </div>

                <button
                  onClick={handleApplyFilters}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-xl shadow-md shadow-emerald-600/10 transition-all cursor-pointer mt-2"
                >
                  Apply Filter criteria
                </button>
              </div>

              {/* Main Catalog Card Display */}
              <div className="lg:col-span-3 flex flex-col gap-6">
                
                {/* Search tags metadata */}
                <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
                  <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">
                    Displaying {products.length} matching grocery items
                  </span>
                </div>

                {products.length === 0 ? (
                  <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-800">
                    <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-base font-bold text-gray-800 dark:text-gray-200">No Grocery Items Found</h3>
                    <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
                      Try resetting filters, adjusting price range, or searching for alternative essential products.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-6">
                    {paginatedProducts.map((prod) => (
                      <ProductCard key={prod.id} product={prod} />
                    ))}
                  </div>
                )}

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-6">
                    <button
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="p-2 border border-gray-100 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-750 disabled:opacity-40"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-xs font-bold px-3">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className="p-2 border border-gray-100 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-750 disabled:opacity-40"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>



          </div>
        )}
      </main>

      {/* support floating panel */}
      <SupportChat />

      {/* Footer component */}
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <StorefrontLayout />
    </AppProvider>
  );
}
