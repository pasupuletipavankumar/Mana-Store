import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../lib/api.js';
import {
  User,
  Category,
  Product,
  Order,
  Payment,
  CartItem,
  WishlistItem,
  Notification,
  SupportTicket,
  Address,
  Coupon
} from '../types.js';

export interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'error' | 'info';
}

export interface SimulatedSms {
  sender: string;
  body: string;
  otpCode?: string;
  time: string;
}

interface AppContextType {
  user: User | null;
  token: string | null;
  cart: CartItem[];
  wishlist: WishlistItem[];
  notifications: Notification[];
  products: Product[];
  categories: Category[];
  orders: Order[];
  coupons: Coupon[];
  addresses: Address[];
  theme: 'light' | 'dark';
  isLoaded: boolean;
  toasts: ToastMessage[];
  
  // Auth Functions
  login: (email: string, password: string) => Promise<void>;
  sendOtp: (mobile: string) => Promise<{ message: string; otp: string }>;
  loginWithOtp: (mobile: string, otp: string) => Promise<void>;
  register: (name: string, mobile: string, email: string, password: string, role?: string) => Promise<void>;
  logout: () => void;
  
  // Cart Functions
  addToCart: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  updateCartQuantity: (productId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  
  // Wishlist
  toggleWishlist: (productId: string) => Promise<void>;
  
  // Notifications
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  
  // Addresses
  fetchAddresses: () => Promise<void>;
  addAddress: (address: Omit<Address, 'id' | 'userId'>) => Promise<void>;
  removeAddress: (id: string) => Promise<void>;
  
  // Orders & Support
  placeOrder: (orderData: {
    cartItems: Array<{ productId: string; quantity: number; price: number }>;
    discount: number;
    total: number;
    gst: number;
    deliveryCharge: number;
    grandTotal: number;
    paymentMethod: string;
    notes?: string;
    shopUpiQrId?: string;
  }) => Promise<any>;
  updateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
  createSupportTicket: (subject: string, message: string) => Promise<void>;
  replyToSupportTicket: (ticketId: string, reply: string) => Promise<void>;
  
  // Theme & Catalog refresh
  toggleTheme: () => void;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;
  refreshCatalog: (searchParams?: {
    search?: string;
    categoryId?: string;
    minPrice?: string;
    maxPrice?: string;
    brand?: string;
    minRating?: string;
    minDiscount?: string;
    sortBy?: string;
  }) => Promise<void>;
  refreshOrders: () => Promise<void>;
  refreshStats: () => Promise<any>;
  refreshTickets: () => Promise<void>;
  tickets: SupportTicket[];
  isStoreOpen: boolean;
  shopkeepers: Array<{ name: string; mobile: string }>;
  refreshStoreStatus: () => Promise<void>;
  updateStoreStatus: (open: boolean) => Promise<void>;
  simulatedSms: SimulatedSms | null;
  triggerSimulatedSms: (sender: string, body: string, otpCode?: string) => void;
  clearSimulatedSms: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isStoreOpen, setIsStoreOpen] = useState<boolean>(true);
  const [shopkeepers, setShopkeepers] = useState<Array<{ name: string; mobile: string }>>([]);
  const [simulatedSms, setSimulatedSms] = useState<SimulatedSms | null>(null);

  // Show customized toast notifications
  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 1200);
  };

  // Dismiss customized toast notification manually
  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const triggerSimulatedSms = (sender: string, body: string, otpCode?: string) => {
    setSimulatedSms({ sender, body, otpCode, time: 'now' });
  };

  const clearSimulatedSms = () => {
    setSimulatedSms(null);
  };

  // Fetch Store Status and Shopkeeper Contacts
  const refreshStoreStatus = async () => {
    try {
      const res = await api.get<any>('/api/store-status');
      if (res) {
        setIsStoreOpen(res.isStoreOpen);
        setShopkeepers(res.shopkeepers || []);
      }
    } catch (err) {
      console.error('Error fetching store status:', err);
    }
  };

  // Update Store Status
  const updateStoreStatus = async (open: boolean) => {
    try {
      const res = await api.put<any>('/api/store-status', { isStoreOpen: open });
      if (res) {
        setIsStoreOpen(res.isStoreOpen);
        showToast(`Store is now ${res.isStoreOpen ? 'OPEN' : 'CLOSED'}`, 'info');
      }
    } catch (err) {
      showToast('Failed to update store status', 'error');
    }
  };

  // Toggle Dark Mode
  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('mana_theme', nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Refresh products list with query params
  const refreshCatalog = async (searchParams?: any) => {
    try {
      let url = '/api/products';
      if (searchParams) {
        const query = new URLSearchParams();
        Object.entries(searchParams).forEach(([key, val]) => {
          if (val) query.append(key, val as string);
        });
        const queryStr = query.toString();
        if (queryStr) url += '?' + queryStr;
      }
      const data = await api.get<Product[]>(url);
      setProducts(data);
    } catch (err: any) {
      console.error('Error fetching products:', err);
    }
  };

  // Refresh orders based on current role
  const refreshOrders = async () => {
    if (!token) return;
    try {
      const data = await api.get<Order[]>('/api/orders');
      setOrders(data);
    } catch (err) {
      console.error('Error fetching orders:', err);
    }
  };

  // Refresh user tickets
  const refreshTickets = async () => {
    if (!token) return;
    try {
      const data = await api.get<SupportTicket[]>('/api/support/tickets');
      setTickets(data);
    } catch (err) {
      console.error('Error fetching tickets:', err);
    }
  };

  const fetchAddresses = async () => {
    if (!token) return;
    try {
      const data = await api.get<Address[]>('/api/addresses');
      setAddresses(data);
    } catch (err) {
      console.error('Error fetching addresses:', err);
    }
  };

  // Bootstrap data on startup or login
  const bootstrapAppData = async (authToken: string) => {
    try {
      await refreshStoreStatus();
      const cats = await api.get<Category[]>('/api/categories');
      setCategories(cats);

      const coups = await api.get<Coupon[]>('/api/coupons');
      setCoupons(coups);

      await refreshCatalog();

      if (authToken) {
        const cartData = await api.get<CartItem[]>('/api/cart');
        setCart(cartData);

        const wishData = await api.get<WishlistItem[]>('/api/wishlist');
        setWishlist(wishData);

        const notifs = await api.get<Notification[]>('/api/notifications');
        setNotifications(notifs);

        await refreshOrders();
        await fetchAddresses();
        await refreshTickets();
      }
    } catch (err) {
      console.error('Bootstrap error:', err);
    } finally {
      setIsLoaded(true);
    }
  };

  // Run on startup
  useEffect(() => {
    // Theme setup
    const savedTheme = localStorage.getItem('mana_theme') as 'light' | 'dark' | null;
    if (savedTheme) {
      setTheme(savedTheme);
      if (savedTheme === 'dark') document.documentElement.classList.add('dark');
    }

    const savedToken = localStorage.getItem('mana_token');
    const savedUserJson = localStorage.getItem('mana_user');

    if (savedToken && savedUserJson) {
      setToken(savedToken);
      setUser(JSON.parse(savedUserJson));
      bootstrapAppData(savedToken);
    } else {
      // Load public products and categories even if logged out
      refreshStoreStatus().then(() => {
        return api.get<Category[]>('/api/categories');
      }).then(cats => {
        setCategories(cats);
        return api.get<Product[]>('/api/products');
      }).then(prods => {
        setProducts(prods);
        return api.get<Coupon[]>('/api/coupons');
      }).then(coups => {
        setCoupons(coups);
        setIsLoaded(true);
      }).catch(err => {
        console.error('Initial metadata load failed', err);
        setIsLoaded(true);
      });
    }
  }, [token]);

  // ==========================================
  // AUTH FLOW
  // ==========================================

  const login = async (email: string, password: string) => {
    try {
      const res = await api.post<{ token: string; user: User }>('/api/auth/login', { email, password });
      localStorage.setItem('mana_token', res.token);
      localStorage.setItem('mana_user', JSON.stringify(res.user));
      setToken(res.token);
      setUser(res.user);
      showToast(`Welcome back, ${res.user.name}!`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Login failed', 'error');
      throw err;
    }
  };

  const sendOtp = async (mobile: string) => {
    try {
      const res = await api.post<{ message: string; otp: string }>('/api/auth/send-otp', { mobile });
      triggerSimulatedSms(
        'Mana Grocery',
        `Verification Code: ${res.otp}. Enter this code to sign in securely to Mana Grocery. Do not share this OTP with anyone.`,
        res.otp
      );
      return res;
    } catch (err: any) {
      showToast(err.message || 'Error sending OTP', 'error');
      throw err;
    }
  };

  const loginWithOtp = async (mobile: string, otp: string) => {
    try {
      const res = await api.post<{ token: string; user: User }>('/api/auth/login-otp', { mobile, otp });
      localStorage.setItem('mana_token', res.token);
      localStorage.setItem('mana_user', JSON.stringify(res.user));
      setToken(res.token);
      setUser(res.user);
      showToast(`Logged in successfully via OTP as ${res.user.name}`, 'success');
    } catch (err: any) {
      showToast(err.message || 'OTP Verification failed', 'error');
      throw err;
    }
  };

  const register = async (name: string, mobile: string, email: string, password: string, role?: string) => {
    try {
      const res = await api.post<{ token: string; user: User }>('/api/auth/register', {
        name,
        mobile,
        email,
        password,
        role
      });
      localStorage.setItem('mana_token', res.token);
      localStorage.setItem('mana_user', JSON.stringify(res.user));
      setToken(res.token);
      setUser(res.user);
      showToast('Account created successfully!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Registration failed', 'error');
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('mana_token');
    localStorage.removeItem('mana_user');
    setToken(null);
    setUser(null);
    setCart([]);
    setWishlist([]);
    setNotifications([]);
    setOrders([]);
    setAddresses([]);
    setTickets([]);
    showToast('Logged out successfully', 'info');
  };

  // ==========================================
  // CART ACTIONS
  // ==========================================

  const addToCart = async (productId: string, quantity: number) => {
    if (!token) {
      showToast('Please login to add items to your cart.', 'info');
      return;
    }
    try {
      await api.post('/api/cart', { productId, quantity });
      const cartData = await api.get<CartItem[]>('/api/cart');
      setCart(cartData);
      showToast('Item added to cart!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Error adding to cart', 'error');
    }
  };

  const removeFromCart = async (productId: string) => {
    if (!token) return;
    try {
      await api.delete(`/api/cart/${productId}`);
      const cartData = await api.get<CartItem[]>('/api/cart');
      setCart(cartData);
      showToast('Item removed from cart', 'info');
    } catch (err: any) {
      showToast(err.message || 'Error removing from cart', 'error');
    }
  };

  const updateCartQuantity = async (productId: string, quantity: number) => {
    if (!token) return;
    try {
      await api.post('/api/cart', { productId, quantity });
      const cartData = await api.get<CartItem[]>('/api/cart');
      setCart(cartData);
    } catch (err: any) {
      showToast(err.message || 'Error updating quantity', 'error');
    }
  };

  const clearCart = async () => {
    if (!token) return;
    try {
      await api.post('/api/cart/clear');
      setCart([]);
      showToast('Cart cleared', 'info');
    } catch (err: any) {
      showToast(err.message || 'Error clearing cart', 'error');
    }
  };

  // ==========================================
  // WISHLIST ACTIONS
  // ==========================================

  const toggleWishlist = async (productId: string) => {
    if (!token) {
      showToast('Please login to add items to your wishlist.', 'info');
      return;
    }
    try {
      const res = await api.post<{ message: string; isFavorited: boolean }>('/api/wishlist/toggle', { productId });
      const wishData = await api.get<WishlistItem[]>('/api/wishlist');
      setWishlist(wishData);
      showToast(res.message, 'success');
    } catch (err: any) {
      showToast(err.message || 'Error updating wishlist', 'error');
    }
  };

  // ==========================================
  // NOTIFICATIONS ACTIONS
  // ==========================================

  const markNotificationRead = async (id: string) => {
    if (!token) return;
    try {
      await api.post(`/api/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    } catch (err) {
      console.error(err);
    }
  };

  const markAllNotificationsRead = async () => {
    if (!token) return;
    try {
      await api.post('/api/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      showToast('All notifications marked as read', 'success');
    } catch (err) {
      console.error(err);
    }
  };

  // ==========================================
  // ADDRESS ACTIONS
  // ==========================================

  const addAddress = async (addrData: Omit<Address, 'id' | 'userId'>) => {
    try {
      await api.post('/api/addresses', addrData);
      await fetchAddresses();
      showToast('Address added successfully', 'success');
    } catch (err: any) {
      showToast(err.message || 'Error adding address', 'error');
    }
  };

  const removeAddress = async (id: string) => {
    try {
      await api.delete(`/api/addresses/${id}`);
      await fetchAddresses();
      showToast('Address removed', 'info');
    } catch (err: any) {
      showToast(err.message || 'Error removing address', 'error');
    }
  };

  // ==========================================
  // ORDERS & SUPPORT
  // ==========================================

  const placeOrder = async (orderData: any) => {
    try {
      const res = await api.post<any>('/api/orders', orderData);
      await refreshOrders();
      // Refetch notifications because a new order notification gets generated automatically
      const notifs = await api.get<Notification[]>('/api/notifications');
      setNotifications(notifs);
      setCart([]); // Clear local cart state
      showToast(`Order #${res.order.id} placed successfully!`, 'success');
      return res;
    } catch (err: any) {
      showToast(err.message || 'Order placement failed', 'error');
      throw err;
    }
  };

  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
    try {
      await api.put(`/api/orders/${orderId}/status`, { status });
      await refreshOrders();
      showToast(`Order #${orderId} status updated to ${status}!`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Error updating order status', 'error');
    }
  };

  const createSupportTicket = async (subject: string, message: string) => {
    try {
      await api.post('/api/support/tickets', { subject, message });
      await refreshTickets();
      showToast('Support ticket raised successfully!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to create support ticket', 'error');
    }
  };

  const replyToSupportTicket = async (ticketId: string, reply: string) => {
    try {
      await api.put(`/api/support/tickets/${ticketId}/reply`, { reply });
      await refreshTickets();
      showToast('Ticket response sent', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to reply to ticket', 'error');
    }
  };

  const refreshStats = async () => {
    try {
      return await api.get('/api/dashboard/stats');
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        token,
        cart,
        wishlist,
        notifications,
        products,
        categories,
        orders,
        coupons,
        addresses,
        theme,
        isLoaded,
        toasts,
        tickets,
        login,
        sendOtp,
        loginWithOtp,
        register,
        logout,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        toggleWishlist,
        markNotificationRead,
        markAllNotificationsRead,
        fetchAddresses,
        addAddress,
        removeAddress,
        placeOrder,
        updateOrderStatus,
        createSupportTicket,
        replyToSupportTicket,
        toggleTheme,
        showToast,
        dismissToast,
        refreshCatalog,
        refreshOrders,
        refreshStats,
        refreshTickets,
        isStoreOpen,
        shopkeepers,
        refreshStoreStatus,
        updateStoreStatus,
        simulatedSms,
        triggerSimulatedSms,
        clearSimulatedSms
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
