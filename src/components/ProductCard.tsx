import React from 'react';
import { useApp } from '../context/AppContext.js';
import { Product } from '../types.js';
import { Heart, ShoppingBag, Star, AlertTriangle, Plus, Minus } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { cart, wishlist, addToCart, removeFromCart, updateCartQuantity, toggleWishlist, isStoreOpen } = useApp();

  const isFavorited = wishlist.some((w) => w.productId === product.id);
  const cartItem = cart.find((c) => c.productId === product.id);
  const quantity = cartItem ? cartItem.quantity : 0;

  const discountedPrice = Math.round(product.price * (1 - product.discount / 100));

  const handleAddToCart = () => {
    addToCart(product.id, 1);
  };

  const handleIncrease = () => {
    updateCartQuantity(product.id, quantity + 1);
  };

  const handleDecrease = () => {
    if (quantity === 1) {
      removeFromCart(product.id);
    } else {
      updateCartQuantity(product.id, quantity - 1);
    }
  };

  return (
    <div id={`product-card-${product.id}`} className="group relative bg-white dark:bg-slate-800 rounded-2xl border border-slate-150 dark:border-slate-700/60 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col h-full overflow-hidden">
      {/* Discount Badge */}
      {product.discount > 0 && (
        <span className="absolute top-3 left-3 z-10 bg-orange-500 text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider shadow-sm">
          {product.discount}% OFF
        </span>
      )}

      {/* Wishlist Button */}
      <button
        id={`wish-btn-${product.id}`}
        onClick={() => toggleWishlist(product.id)}
        className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/80 dark:bg-slate-900/80 hover:bg-white dark:hover:bg-slate-900 text-slate-500 hover:text-rose-500 dark:text-slate-400 border border-slate-150 dark:border-slate-800 transition-colors shadow-xs"
        aria-label="Add to Wishlist"
      >
        <Heart className={`w-4 h-4 transition-transform group-hover:scale-110 ${isFavorited ? 'fill-rose-500 text-rose-500' : ''}`} />
      </button>

      {/* Product Image */}
      <div className="relative aspect-square w-full bg-gray-50 dark:bg-gray-900 overflow-hidden flex items-center justify-center p-4">
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="max-h-full object-contain transition-transform duration-500 group-hover:scale-105"
        />
        {!product.isAvailable || product.stock === 0 ? (
          <div className="absolute inset-0 bg-black/40 dark:bg-black/60 flex items-center justify-center backdrop-blur-[1px]">
            <span className="bg-gray-900 text-white text-xs font-semibold px-3 py-1.5 rounded-lg">
              Out of Stock
            </span>
          </div>
        ) : null}
      </div>

      {/* Card Info */}
      <div className="p-4 flex flex-col flex-grow">
        {/* Brand */}
        <span className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
          {product.brand}
        </span>

        {/* Title */}
        <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100 mt-1 line-clamp-1">
          {product.name}
        </h3>

        {/* Unit */}
        <span className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 font-medium">
          Unit: {product.unit}
        </span>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mt-2">
          <div className="flex text-amber-400">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-3.5 h-3.5 ${
                  i < Math.floor(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-200 dark:text-gray-700'
                }`}
              />
            ))}
          </div>
          <span className="text-xs font-bold text-gray-600 dark:text-gray-300">
            {product.rating.toFixed(1)}
          </span>
        </div>

        {/* Price & Cart Actions */}
        <div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-700/50 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                ₹{discountedPrice}
              </span>
              {product.discount > 0 && (
                <span className="text-xs text-gray-400 line-through">
                  ₹{product.price}
                </span>
              )}
            </div>
            {/* Low stock indicators */}
            {product.isAvailable && product.stock > 0 && product.stock < 10 && (
              <span className="flex items-center gap-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400 mt-1">
                <AlertTriangle className="w-3 h-3" /> Only {product.stock} left!
              </span>
            )}
          </div>

          {/* Add / Qty Control */}
          {!isStoreOpen ? (
            <button
              disabled
              className="px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/20 text-rose-500 text-xs font-semibold border border-rose-200 dark:border-rose-900/30 cursor-not-allowed h-9"
              title="Store is currently closed"
            >
              Closed
            </button>
          ) : product.isAvailable && product.stock > 0 ? (
            quantity > 0 ? (
              <div className="flex items-center border border-emerald-500 dark:border-emerald-600 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 overflow-hidden h-9">
                <button
                  onClick={handleDecrease}
                  className="px-2 py-1 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-950/40 transition-colors"
                  aria-label="Decrease Quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 text-sm font-bold text-emerald-700 dark:text-emerald-300 min-w-[20px] text-center">
                  {quantity}
                </span>
                <button
                  onClick={handleIncrease}
                  className="px-2 py-1 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-950/40 transition-colors"
                  aria-label="Increase Quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                id={`add-cart-btn-${product.id}`}
                onClick={handleAddToCart}
                className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs hover:shadow-md transition-all h-9"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                Add
              </button>
            )
          ) : (
            <button
              disabled
              className="px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-400 text-xs font-semibold cursor-not-allowed h-9"
            >
              Unavailable
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
