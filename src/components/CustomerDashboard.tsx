import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext.js';
import { api } from '../lib/api.js';
import { Order, OrderItem, Address, SupportTicket, Product } from '../types.js';
import {
  User,
  ShoppingBag,
  Heart,
  MapPin,
  Bell,
  HelpCircle,
  Clock,
  CheckCircle,
  Plus,
  Trash,
  ChevronRight,
  Printer,
  Sparkles,
  X
} from 'lucide-react';

export const CustomerDashboard: React.FC = () => {
  const {
    user,
    orders,
    wishlist,
    notifications,
    addresses,
    tickets,
    products,
    addAddress,
    removeAddress,
    markNotificationRead,
    markAllNotificationsRead,
    addToCart,
    toggleWishlist,
    refreshOrders,
    refreshTickets,
    fetchAddresses,
    coupons
  } = useApp();

  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'wishlist' | 'addresses' | 'tickets' | 'notifications'>('orders');

  // Address form states
  const [showAddAddr, setShowAddAddr] = useState(false);
  const [addrName, setAddrName] = useState('');
  const [addrMobile, setAddrMobile] = useState('');
  const [addrLine, setAddrLine] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrPincode, setAddrPincode] = useState('');

  // Selected order details for invoice overlay
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedOrderItems, setSelectedOrderItems] = useState<any[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);

  useEffect(() => {
    refreshOrders();
    refreshTickets();
    fetchAddresses();
  }, [activeTab]);

  const handleCreateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrName || !addrMobile || !addrLine || !addrCity || !addrPincode) return;
    await addAddress({
      name: addrName,
      mobile: addrMobile,
      addressLine: addrLine,
      city: addrCity,
      pincode: addrPincode,
      isDefault: addresses.length === 0
    });
    // Reset form
    setAddrName('');
    setAddrMobile('');
    setAddrLine('');
    setAddrCity('');
    setAddrPincode('');
    setShowAddAddr(false);
  };

  const fetchOrderItems = async (order: Order) => {
    setLoadingItems(true);
    setSelectedOrder(order);
    try {
      const items = await api.get<OrderItem[]>(`/api/orders/${order.id}/items`);
      // Attach product details
      const detailedItems = items.map((it) => {
        const prod = products.find((p) => p.id === it.productId);
        return {
          ...it,
          product: prod || { name: 'Unknown Product', brand: 'Generic', unit: '1 unit', image: '' }
        };
      });
      setSelectedOrderItems(detailedItems);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingItems(false);
    }
  };

  const printInvoice = () => {
    window.print();
  };

  // Status index for progress bar
  const statusSteps = ['Pending', 'Accepted', 'Preparing', 'Packed', 'Ready for Pickup', 'Collected'];
  const getStatusIndex = (status: string) => {
    if (status === 'Rejected') return -1;
    return statusSteps.indexOf(status);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Sidebar Navigation */}
      <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-4 shadow-xs h-fit">
        <div className="flex items-center gap-3 p-2 mb-6">
          <div className="bg-emerald-100 dark:bg-emerald-950/50 p-2.5 rounded-xl text-emerald-600 dark:text-emerald-400">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-gray-800 dark:text-gray-100 text-sm truncate max-w-[150px]">
              {user?.name}
            </h4>
            <span className="text-xs text-gray-400 dark:text-gray-500 capitalize">{user?.role}</span>
          </div>
        </div>

        <nav className="flex flex-col gap-1.5">
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-left transition-all ${
              activeTab === 'orders'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/30'
            }`}
          >
            <ShoppingBag className="w-4 h-4" /> Track Orders
          </button>
          <button
            onClick={() => setActiveTab('wishlist')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-left transition-all ${
              activeTab === 'wishlist'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/30'
            }`}
          >
            <Heart className="w-4 h-4" /> My Wishlist
          </button>
          <button
            onClick={() => setActiveTab('addresses')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-left transition-all ${
              activeTab === 'addresses'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/30'
            }`}
          >
            <MapPin className="w-4 h-4" /> Saved Addresses
          </button>
          <button
            onClick={() => setActiveTab('notifications')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-left transition-all ${
              activeTab === 'notifications'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/30'
            }`}
          >
            <Bell className="w-4 h-4" /> Inbox Notices
            {notifications.filter((n) => !n.isRead).length > 0 && (
              <span className="ml-auto bg-rose-500 text-white text-[9px] font-bold h-4 w-4 rounded-full flex items-center justify-center">
                {notifications.filter((n) => !n.isRead).length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('tickets')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-left transition-all ${
              activeTab === 'tickets'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/30'
            }`}
          >
            <HelpCircle className="w-4 h-4" /> Support Tickets
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-left transition-all ${
              activeTab === 'profile'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/30'
            }`}
          >
            <User className="w-4 h-4" /> My Profile
          </button>
        </nav>
      </div>

      {/* Main Panel */}
      <div className="lg:col-span-3">
        {/* Tab 1: Profile */}
        {activeTab === 'profile' && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-6 shadow-xs animate-fade-in">
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 border-b border-gray-100 dark:border-gray-700 pb-3 mb-6">
              My Profile Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Full Name
                </label>
                <div className="text-sm font-semibold text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-gray-900/40 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
                  {user?.name}
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Mobile Number
                </label>
                <div className="text-sm font-semibold text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-gray-900/40 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
                  {user?.mobile || 'Not Linked'}
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <div className="text-sm font-semibold text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-gray-900/40 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
                  {user?.email}
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Security Token Authorization
                </label>
                <div className="text-xs font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 p-3 rounded-xl border border-emerald-100 dark:border-emerald-900/40 truncate">
                  ACTIVE_JWT_VERIFIED
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Orders Tracking */}
        {activeTab === 'orders' && (
          <div className="flex flex-col gap-6 animate-fade-in">
            {/* Orders List */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-6 shadow-xs">
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 border-b border-gray-100 dark:border-gray-700 pb-3 mb-6">
                Active & Past Queue Orders
              </h3>

              {orders.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-3 animate-bounce" />
                  <p className="text-sm text-gray-500 font-medium">You have not placed any orders yet.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {orders.map((order) => {
                    const statusIndex = getStatusIndex(order.status);
                    const isRejected = order.status === 'Rejected';

                    return (
                      <div
                        key={order.id}
                        className="border border-gray-100 dark:border-gray-700/60 rounded-2xl p-4 md:p-6 bg-gray-50/50 dark:bg-gray-900/20 flex flex-col gap-4 hover:border-emerald-200 dark:hover:border-emerald-900/50 transition-all duration-300"
                      >
                        {/* Order Meta Header */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-100 dark:border-gray-800">
                          <div>
                            <span className="text-xs text-gray-400">Order ID</span>
                            <h4 className="text-sm font-bold text-gray-800 dark:text-gray-100">
                              #{order.id}
                            </h4>
                          </div>
                          <div>
                            <span className="text-xs text-gray-400 block text-right">Date</span>
                            <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                              {new Date(order.createdAt).toLocaleDateString()} at{' '}
                              {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <div className="flex gap-2">
                            <span
                              className={`text-[11px] font-bold px-3 py-1 rounded-full ${
                                isRejected
                                  ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300'
                                  : order.status === 'Collected'
                                  ? 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
                                  : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                              }`}
                            >
                              {order.status}
                            </span>
                            <button
                              onClick={() => fetchOrderItems(order)}
                              className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                            >
                              Details & Invoice <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Status timeline */}
                        {!isRejected && order.status !== 'Collected' ? (
                          <div className="py-4">
                            <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 mb-2">
                              {statusSteps.map((step, idx) => (
                                <span
                                  key={step}
                                  className={`${
                                    idx <= statusIndex
                                      ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                                      : ''
                                  }`}
                                >
                                  {step}
                                </span>
                              ))}
                            </div>
                            <div className="relative h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                              <div
                                className="absolute left-0 top-0 h-full bg-emerald-500 rounded-full transition-all duration-500"
                                style={{ width: `${(statusIndex / (statusSteps.length - 1)) * 100}%` }}
                              />
                            </div>
                            <p className="text-xs text-gray-500 mt-3 font-medium">
                              {order.status === 'Packed'
                                ? '🎉 Pack Complete! Visit Mana Store queue-free pickup counter to collect.'
                                : order.status === 'Ready for Pickup'
                                ? '🛒 Ready at Pickup Counter! Collect immediately.'
                                : '📦 Shopkeeper is currently organizing your grocery order.'}
                            </p>
                          </div>
                        ) : isRejected ? (
                          <div className="text-xs font-medium text-rose-600 dark:text-rose-400 py-2">
                            This order was cancelled. Direct refund initiated if paid online.
                          </div>
                        ) : (
                          <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400 py-2 flex items-center gap-1">
                            <CheckCircle className="w-4 h-4" /> Successfully collected! Thank you for reducing queue time.
                          </div>
                        )}

                        {/* Order Pricing Total */}
                        <div className="flex items-center justify-between text-xs pt-3 border-t border-gray-100 dark:border-gray-800">
                          <span className="font-semibold text-gray-500">
                            Total Price: ₹{order.total} (GST: ₹{order.gst})
                          </span>
                          <span className="font-bold text-gray-800 dark:text-gray-100 text-sm">
                            Grand Paid: ₹{order.grandTotal}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Active Invoice Modal Backdrop Overlay */}
            {selectedOrder && (
              <div className="fixed inset-0 bg-black/60 z-[999] flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in print:relative print:bg-white print:z-0 print:p-0">
                <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto border border-gray-100 dark:border-gray-800 print:shadow-none print:border-none print:max-h-full print:p-0">
                  <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800 mb-6 print:hidden">
                    <h4 className="font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                      <Printer className="w-5 h-5 text-emerald-600" /> Print Order Invoice
                    </h4>
                    <button
                      onClick={() => setSelectedOrder(null)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Invoice content to print */}
                  <div id="printable-invoice" className="flex flex-col gap-6 font-sans">
                    {/* Header */}
                    <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                      <div>
                        <h2 className="text-2xl font-black text-emerald-600">MANA STORE</h2>
                        <p className="text-xs text-gray-500">Smart Grocery Queue Management</p>
                        <p className="text-[10px] text-gray-400">GSTIN: 29AAAAA1111A1Z1</p>
                      </div>
                      <div className="text-right">
                        <h3 className="text-base font-bold text-gray-800">TAX INVOICE</h3>
                        <p className="text-xs text-gray-500">Invoice: #{selectedOrder.id}</p>
                        <p className="text-xs text-gray-500">Date: {new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>

                    {/* Customer info */}
                    <div className="grid grid-cols-2 gap-4 text-xs pb-4 border-b border-gray-200">
                      <div>
                        <h5 className="font-bold text-gray-700">Billing To:</h5>
                        <p className="font-medium text-gray-800">{user?.name}</p>
                        <p className="text-gray-500">Mobile: {user?.mobile}</p>
                        <p className="text-gray-500">Email: {user?.email}</p>
                      </div>
                      <div className="text-right">
                        <h5 className="font-bold text-gray-700">Store Pickup Location:</h5>
                        <p className="font-semibold text-emerald-700">Mana Store Inc.</p>
                        <p className="text-gray-500">Outer Ring Road, Bangalore</p>
                        <p className="text-gray-500">Contact: +91 9876543210</p>
                      </div>
                    </div>

                    {/* Table items */}
                    <div>
                      <h5 className="text-xs font-bold text-gray-700 mb-2">Itemized Breakdown:</h5>
                      {loadingItems ? (
                        <p className="text-xs text-center text-gray-500 py-4">Fetching items...</p>
                      ) : (
                        <table className="w-full text-xs text-left">
                          <thead>
                            <tr className="bg-gray-100 text-gray-700 border-b border-gray-200 font-bold">
                              <th className="p-2">Item Name</th>
                              <th className="p-2">Brand</th>
                              <th className="p-2 text-center">Qty</th>
                              <th className="p-2 text-right">Price</th>
                              <th className="p-2 text-right">Subtotal</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedOrderItems.map((item) => (
                              <tr key={item.id} className="border-b border-gray-100">
                                <td className="p-2 font-medium text-gray-800">{item.product.name}</td>
                                <td className="p-2 text-gray-500">{item.product.brand}</td>
                                <td className="p-2 text-center text-gray-800">{item.quantity}</td>
                                <td className="p-2 text-right text-gray-800">₹{item.price}</td>
                                <td className="p-2 text-right font-medium text-gray-800">₹{item.price * item.quantity}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>

                    {/* Summary Math */}
                    <div className="flex justify-end pt-4">
                      <div className="w-1/2 text-xs flex flex-col gap-1.5 text-right">
                        <div className="flex justify-between text-gray-500">
                          <span>Items Total:</span>
                          <span>₹{selectedOrder.total}</span>
                        </div>
                        <div className="flex justify-between text-gray-500">
                          <span>Festival Discount:</span>
                          <span className="text-emerald-600">-₹{selectedOrder.discount}</span>
                        </div>
                        <div className="flex justify-between text-gray-500">
                          <span>GST (18%):</span>
                          <span>₹{selectedOrder.gst}</span>
                        </div>
                        <div className="flex justify-between text-gray-500">
                          <span>Delivery/Packing:</span>
                          <span>₹{selectedOrder.deliveryCharge}</span>
                        </div>
                        <div className="flex justify-between font-bold text-base text-gray-800 pt-2 border-t border-gray-200">
                          <span>Grand Total (Paid):</span>
                          <span className="text-emerald-700">₹{selectedOrder.grandTotal}</span>
                        </div>
                      </div>
                    </div>

                    {/* Footer note */}
                    <div className="text-center text-[10px] text-gray-400 mt-6 pt-4 border-t border-dashed border-gray-300">
                      <p>This is a computer-generated tax receipt. No physical signature is required.</p>
                      <p className="font-bold text-emerald-600 mt-1">Thank you for helping us reduce physical queues!</p>
                    </div>
                  </div>

                  {/* Print Actions */}
                  <div className="mt-8 flex gap-3 justify-end print:hidden">
                    <button
                      onClick={() => setSelectedOrder(null)}
                      className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-semibold text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      Close
                    </button>
                    <button
                      onClick={printInvoice}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 transition-all"
                    >
                      <Printer className="w-4 h-4" /> Print Invoice / Save PDF
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Wishlist */}
        {activeTab === 'wishlist' && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-6 shadow-xs animate-fade-in">
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 border-b border-gray-100 dark:border-gray-700 pb-3 mb-6">
              My Saved Wishlist ({wishlist.length} Items)
            </h3>

            {wishlist.length === 0 ? (
              <div className="text-center py-12">
                <Heart className="w-12 h-12 text-gray-300 mx-auto mb-3 animate-pulse" />
                <p className="text-sm text-gray-500">Your wishlist is empty. Browse products to save for later.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {wishlist.map((w) => {
                  const prod = products.find((p) => p.id === w.productId);
                  if (!prod) return null;

                  return (
                    <div
                      key={w.id}
                      className="border border-gray-100 dark:border-gray-700 p-4 rounded-2xl flex items-center gap-4 bg-gray-50/50 dark:bg-gray-900/30 hover:border-emerald-200 transition-colors"
                    >
                      <img
                        src={prod.image}
                        alt={prod.name}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 object-contain bg-white dark:bg-gray-900 rounded-lg p-1 border border-gray-100 dark:border-gray-800"
                      />
                      <div className="flex-grow min-w-0">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                          {prod.brand}
                        </span>
                        <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200 truncate mt-0.5">
                          {prod.name}
                        </h4>
                        <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                          ₹{Math.round(prod.price * (1 - prod.discount / 100))}
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => addToCart(prod.id, 1)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition-colors"
                        >
                          Add Cart
                        </button>
                        <button
                          onClick={() => toggleWishlist(prod.id)}
                          className="text-[10px] font-semibold text-rose-500 hover:underline flex items-center justify-center gap-0.5"
                        >
                          <Trash className="w-3 h-3" /> Remove
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Addresses */}
        {activeTab === 'addresses' && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-6 shadow-xs animate-fade-in">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3 mb-6">
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                My Saved Addresses
              </h3>
              <button
                onClick={() => setShowAddAddr(!showAddAddr)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all shadow-md shadow-emerald-600/10"
              >
                <Plus className="w-4 h-4" /> Add Address
              </button>
            </div>

            {/* Address Form */}
            {showAddAddr && (
              <form onSubmit={handleCreateAddress} className="bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-4 rounded-2xl flex flex-col gap-3 mb-6 animate-fade-in">
                <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                  New Address details
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Recipient's Full Name"
                    value={addrName}
                    onChange={(e) => setAddrName(e.target.value)}
                    className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2 rounded-xl focus:outline-hidden focus:border-emerald-500 dark:text-gray-100"
                    required
                  />
                  <input
                    type="tel"
                    placeholder="Mobile Contact"
                    value={addrMobile}
                    onChange={(e) => setAddrMobile(e.target.value)}
                    className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2 rounded-xl focus:outline-hidden focus:border-emerald-500 dark:text-gray-100"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Address Line, Flat, Area"
                    value={addrLine}
                    onChange={(e) => setAddrLine(e.target.value)}
                    className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2 rounded-xl focus:outline-hidden focus:border-emerald-500 dark:text-gray-100 md:col-span-2"
                    required
                  />
                  <input
                    type="text"
                    placeholder="City"
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                    className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2 rounded-xl focus:outline-hidden focus:border-emerald-500 dark:text-gray-100"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Pincode (6 digits)"
                    value={addrPincode}
                    onChange={(e) => setAddrPincode(e.target.value)}
                    className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2 rounded-xl focus:outline-hidden focus:border-emerald-500 dark:text-gray-100"
                    required
                  />
                </div>
                <div className="flex gap-2 justify-end mt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddAddr(false)}
                    className="px-3 py-1.5 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-semibold text-gray-500 dark:text-gray-400"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-1.5 rounded-xl transition-all"
                  >
                    Save Address
                  </button>
                </div>
              </form>
            )}

            {/* Address List */}
            {addresses.length === 0 ? (
              <div className="text-center py-12 text-gray-500 text-xs">
                No saved addresses. Add one to complete online deliveries if requested.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {addresses.map((a) => (
                  <div
                    key={a.id}
                    className="border border-gray-100 dark:border-gray-700/60 rounded-2xl p-4 bg-gray-50/50 dark:bg-gray-900/30 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-1.5 mb-2">
                        <span className="font-bold text-gray-800 dark:text-gray-100 text-xs">
                          {a.name}
                        </span>
                        {a.isDefault && (
                          <span className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 text-[9px] font-bold px-1.5 py-0.5 rounded-md uppercase">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                        {a.addressLine}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {a.city} - {a.pincode}
                      </p>
                      <p className="text-xs text-gray-400 mt-2 font-medium">Contact: {a.mobile}</p>
                    </div>
                    <button
                      onClick={() => removeAddress(a.id)}
                      className="text-rose-500 hover:text-rose-600 text-xs font-bold flex items-center gap-1 mt-4 hover:underline self-end"
                    >
                      <Trash className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 5: Support Tickets */}
        {activeTab === 'tickets' && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-6 shadow-xs animate-fade-in">
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 border-b border-gray-100 dark:border-gray-700 pb-3 mb-6">
              My Support Inquiries ({tickets.length})
            </h3>

            {tickets.length === 0 ? (
              <div className="text-center py-12">
                <HelpCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-sm text-gray-500">You have no active support tickets filed.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {tickets.map((t) => (
                  <div
                    key={t.id}
                    className="border border-gray-100 dark:border-gray-700 p-4 rounded-2xl bg-gray-50/50 dark:bg-gray-900/30 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
                      <span className="font-bold text-gray-800 dark:text-gray-100 text-xs">
                        {t.subject}
                      </span>
                      <span
                        className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          t.status === 'Resolved'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950/40'
                        }`}
                      >
                        {t.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      <strong className="text-gray-700 dark:text-gray-300">My Inquiry:</strong> {t.message}
                    </p>
                    {t.reply ? (
                      <div className="bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-100 dark:border-emerald-900/40 p-3 rounded-xl mt-2 text-xs">
                        <strong className="text-emerald-800 dark:text-emerald-300 block mb-1">
                          Shopkeeper Response:
                        </strong>
                        <p className="text-emerald-700 dark:text-emerald-200 italic">"{t.reply}"</p>
                      </div>
                    ) : (
                      <span className="text-[10px] text-gray-400 italic mt-2 block">
                        Waiting for shopkeeper to address this inquiry.
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 6: Notifications Inbox */}
        {activeTab === 'notifications' && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-6 shadow-xs animate-fade-in">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3 mb-6">
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                Notification Inbox Notices
              </h3>
              {notifications.some((n) => !n.isRead) && (
                <button
                  onClick={markAllNotificationsRead}
                  className="text-xs font-bold text-emerald-600 hover:underline"
                >
                  Mark All Read
                </button>
              )}
            </div>

            {notifications.length === 0 ? (
              <div className="text-center py-12 text-gray-500 text-xs">
                Inbox clear. You have no pending notifications.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    onClick={() => !notif.isRead && markNotificationRead(notif.id)}
                    className={`p-4 rounded-2xl border transition-colors cursor-pointer flex flex-col gap-1 ${
                      notif.isRead
                        ? 'border-gray-100 dark:border-gray-800/80 bg-white dark:bg-gray-800/30 text-gray-500'
                        : 'border-emerald-100 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/10 text-gray-800 dark:text-gray-200'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-bold text-gray-400">
                      <span className="uppercase tracking-wider flex items-center gap-1">
                        {!notif.isRead && (
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        )}
                        {notif.type} notice
                      </span>
                      <span>{new Date(notif.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-xs leading-relaxed whitespace-pre-wrap mt-1 font-medium">
                      {notif.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
