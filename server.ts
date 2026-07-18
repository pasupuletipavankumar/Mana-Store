import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { createServer as createViteServer } from 'vite';
import {
  initDb,
  saveDb,
  User,
  Product,
  Category,
  Order,
  OrderItem,
  Payment,
  CartItem,
  WishlistItem,
  Notification,
  SupportTicket,
  Address,
  Coupon,
  ShopUpiQr
} from './src/db/db.js';

// Initialize the database and get active schema
const db = initDb();

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'mana_store_secret_jwt_key_2026';

// Middleware for parsing requests with custom limits for image upload support
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// In-memory store for pending OTP requests (mock SMS service)
const otpStore: Record<string, { otp: string; expiresAt: number }> = {};

// Helper to generate transaction ID
function generateTxnId() {
  return 'TXN' + Math.random().toString(36).substring(2, 11).toUpperCase();
}

// Authentication Middleware
export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: 'customer' | 'shopkeeper' | 'admin';
    name: string;
    mobile: string;
  };
}

const authenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({ error: 'Access denied. Token missing.' });
    return;
  }

  try {
    const verified = jwt.verify(token, JWT_SECRET) as any;
    req.user = verified;
    next();
  } catch (err) {
    res.status(403).json({ error: 'Invalid or expired token.' });
  }
};

const authorizeRoles = (...roles: Array<'customer' | 'shopkeeper' | 'admin'>) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Unauthorized role.' });
      return;
    }
    next();
  };
};

// ==========================================
// 1. AUTHENTICATION ENDPOINTS
// ==========================================

// Register
app.post('/api/auth/register', (req: Request, res: Response): void => {
  const { name, mobile, email, password, role } = req.body;

  if (!name || !mobile || !email || !password) {
    res.status(400).json({ error: 'All fields are required.' });
    return;
  }

  const existingEmail = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  const existingMobile = db.users.find((u) => u.mobile === mobile);

  if (existingEmail) {
    res.status(400).json({ error: 'Email already registered.' });
    return;
  }
  if (existingMobile) {
    res.status(400).json({ error: 'Mobile number already registered.' });
    return;
  }

  const userRole = role && ['customer', 'shopkeeper', 'admin'].includes(role) ? role : 'customer';
  const passwordHash = bcrypt.hashSync(password, 10);
  const newUser: User = {
    id: 'user-' + Date.now(),
    name,
    mobile,
    email,
    passwordHash,
    role: userRole,
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  saveDb(db);

  const token = jwt.sign(
    { id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name, mobile: newUser.mobile },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.status(201).json({
    message: 'Registration successful',
    token,
    user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, mobile: newUser.mobile }
  });
});

// Login
app.post('/api/auth/login', (req: Request, res: Response): void => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    res.status(400).json({ error: 'Invalid email or password.' });
    return;
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name, mobile: user.mobile },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({
    message: 'Login successful',
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role, mobile: user.mobile }
  });
});

// Send simulated OTP
app.post('/api/auth/send-otp', (req: Request, res: Response): void => {
  const { mobile } = req.body;

  if (!mobile) {
    res.status(400).json({ error: 'Mobile number is required.' });
    return;
  }

  // Find or create customer
  let user = db.users.find((u) => u.mobile === mobile);
  const code = Math.floor(100000 + Math.random() * 900000).toString(); // 6 digit OTP

  // Save in-memory with 5 minutes expiry
  otpStore[mobile] = {
    otp: code,
    expiresAt: Date.now() + 5 * 60 * 1000
  };

  console.log(`[SMS-Simulation] Sending OTP ${code} to mobile: ${mobile}`);

  res.json({
    message: `OTP sent successfully to ${mobile}. For development, the simulated OTP is: ${code}`,
    otp: code // Send back for quick testing in dev sandbox
  });
});

// Verify OTP Login
app.post('/api/auth/login-otp', (req: Request, res: Response): void => {
  const { mobile, otp } = req.body;

  if (!mobile || !otp) {
    res.status(400).json({ error: 'Mobile number and OTP are required.' });
    return;
  }

  const store = otpStore[mobile];
  if (!store || store.expiresAt < Date.now() || store.otp !== otp) {
    res.status(400).json({ error: 'Invalid or expired OTP. Please try again.' });
    return;
  }

  // Clear verified OTP
  delete otpStore[mobile];

  let user = db.users.find((u) => u.mobile === mobile);
  if (!user) {
    // Auto-create customer
    user = {
      id: 'user-' + Date.now(),
      name: 'User ' + mobile.substring(6),
      mobile,
      email: `${mobile}@manastore.com`,
      passwordHash: bcrypt.hashSync('defaultPass123', 10),
      role: 'customer',
      createdAt: new Date().toISOString()
    };
    db.users.push(user);
    saveDb(db);
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name, mobile: user.mobile },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({
    message: 'Login successful via OTP',
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role, mobile: user.mobile }
  });
});

// ==========================================
// 2. PRODUCT & CATEGORY ENDPOINTS
// ==========================================

// Get categories
app.get('/api/categories', (req: Request, res: Response): void => {
  res.json(db.categories);
});

// Manage categories (Shopkeeper/Admin)
app.post('/api/categories', authenticateToken, authorizeRoles('shopkeeper', 'admin'), (req: AuthenticatedRequest, res: Response): void => {
  const { name, icon, image } = req.body;
  if (!name) {
    res.status(400).json({ error: 'Category name is required' });
    return;
  }
  const newCat: Category = {
    id: 'cat-' + Date.now(),
    name,
    icon: icon || 'Box',
    image: image || ''
  };
  db.categories.push(newCat);
  saveDb(db);
  res.status(201).json(newCat);
});

// Edit category (Shopkeeper/Admin)
app.put('/api/categories/:id', authenticateToken, authorizeRoles('shopkeeper', 'admin'), (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  const { name, icon, image } = req.body;
  const cat = db.categories.find((c) => c.id === id);
  if (!cat) {
    res.status(404).json({ error: 'Category not found' });
    return;
  }
  if (name) cat.name = name;
  if (icon) cat.icon = icon;
  if (image !== undefined) cat.image = image;

  saveDb(db);
  res.json(cat);
});

// Delete category (Shopkeeper/Admin)
app.delete('/api/categories/:id', authenticateToken, authorizeRoles('shopkeeper', 'admin'), (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  const index = db.categories.findIndex((c) => c.id === id);
  if (index === -1) {
    res.status(404).json({ error: 'Category not found' });
    return;
  }
  db.categories.splice(index, 1);
  saveDb(db);
  res.json({ message: 'Category deleted successfully' });
});

// Get Store Status and Contact Numbers
app.get('/api/store-status', (req: Request, res: Response): void => {
  const isStoreOpen = db.isStoreOpen !== undefined ? db.isStoreOpen : true;
  const shopkeepers = db.users
    .filter((u) => u.role === 'shopkeeper' || u.role === 'admin')
    .map((u) => ({ name: u.name, mobile: u.mobile }));
  res.json({ isStoreOpen, shopkeepers });
});

// Update Store Status (Shopkeeper/Admin)
app.put('/api/store-status', authenticateToken, authorizeRoles('shopkeeper', 'admin'), (req: AuthenticatedRequest, res: Response): void => {
  const { isStoreOpen } = req.body;
  if (isStoreOpen === undefined) {
    res.status(400).json({ error: 'isStoreOpen is required' });
    return;
  }
  db.isStoreOpen = isStoreOpen;
  saveDb(db);
  res.json({ isStoreOpen: db.isStoreOpen });
});

// Get all Shop UPI QR Codes
app.get('/api/shop-upi-qrs', (req: Request, res: Response): void => {
  res.json(db.shopUpiQrs || []);
});

// Create Shop UPI QR Code (Shopkeeper/Admin)
app.post('/api/shop-upi-qrs', authenticateToken, authorizeRoles('shopkeeper', 'admin'), (req: AuthenticatedRequest, res: Response): void => {
  const { name, upiId, qrImage, isActive } = req.body;
  if (!name || !upiId) {
    res.status(400).json({ error: 'Name and UPI ID are required' });
    return;
  }
  const newQr: ShopUpiQr = {
    id: 'upi-' + Date.now(),
    name,
    upiId,
    qrImage: qrImage || '',
    isActive: isActive !== undefined ? isActive : true,
    createdAt: new Date().toISOString()
  };
  if (!db.shopUpiQrs) {
    db.shopUpiQrs = [];
  }
  db.shopUpiQrs.push(newQr);
  saveDb(db);
  res.status(201).json(newQr);
});

// Update Shop UPI QR Code (Shopkeeper/Admin)
app.put('/api/shop-upi-qrs/:id', authenticateToken, authorizeRoles('shopkeeper', 'admin'), (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  const { name, upiId, qrImage, isActive } = req.body;
  if (!db.shopUpiQrs) {
    res.status(404).json({ error: 'UPI QR code not found' });
    return;
  }
  const qr = db.shopUpiQrs.find((q) => q.id === id);
  if (!qr) {
    res.status(404).json({ error: 'UPI QR code not found' });
    return;
  }
  if (name !== undefined) qr.name = name;
  if (upiId !== undefined) qr.upiId = upiId;
  if (qrImage !== undefined) qr.qrImage = qrImage;
  if (isActive !== undefined) qr.isActive = isActive;

  saveDb(db);
  res.json(qr);
});

// Toggle Active Status of Shop UPI QR Code (Shopkeeper/Admin)
app.put('/api/shop-upi-qrs/:id/toggle', authenticateToken, authorizeRoles('shopkeeper', 'admin'), (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  if (!db.shopUpiQrs) {
    res.status(404).json({ error: 'UPI QR code not found' });
    return;
  }
  const qr = db.shopUpiQrs.find((q) => q.id === id);
  if (!qr) {
    res.status(404).json({ error: 'UPI QR code not found' });
    return;
  }
  qr.isActive = !qr.isActive;
  saveDb(db);
  res.json(qr);
});

// Delete Shop UPI QR Code (Shopkeeper/Admin)
app.delete('/api/shop-upi-qrs/:id', authenticateToken, authorizeRoles('shopkeeper', 'admin'), (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  if (!db.shopUpiQrs) {
    res.status(404).json({ error: 'UPI QR code not found' });
    return;
  }
  const index = db.shopUpiQrs.findIndex((q) => q.id === id);
  if (index === -1) {
    res.status(404).json({ error: 'UPI QR code not found' });
    return;
  }
  db.shopUpiQrs.splice(index, 1);
  saveDb(db);
  res.json({ message: 'UPI QR code deleted successfully' });
});

// Get products (with pagination, filters, searching, and sorting)
app.get('/api/products', (req: Request, res: Response): void => {
  const { search, categoryId, minPrice, maxPrice, brand, minRating, minDiscount, sortBy } = req.query;

  let results = [...db.products];

  // Live search by name, brand, description, category
  if (search) {
    const term = (search as string).toLowerCase();
    results = results.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.brand.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term)
    );
  }

  // Filter by category
  if (categoryId) {
    results = results.filter((p) => p.categoryId === categoryId);
  }

  // Filter by brand
  if (brand) {
    results = results.filter((p) => p.brand.toLowerCase() === (brand as string).toLowerCase());
  }

  // Filter by price range
  if (minPrice) {
    results = results.filter((p) => p.price >= parseFloat(minPrice as string));
  }
  if (maxPrice) {
    results = results.filter((p) => p.price <= parseFloat(maxPrice as string));
  }

  // Filter by rating
  if (minRating) {
    results = results.filter((p) => p.rating >= parseFloat(minRating as string));
  }

  // Filter by discount
  if (minDiscount) {
    results = results.filter((p) => p.discount >= parseFloat(minDiscount as string));
  }

  // Sorting
  if (sortBy) {
    switch (sortBy as string) {
      case 'price-asc':
        results.sort((a, b) => a.price * (1 - a.discount / 100) - b.price * (1 - b.discount / 100));
        break;
      case 'price-desc':
        results.sort((a, b) => b.price * (1 - b.discount / 100) - a.price * (1 - a.discount / 100));
        break;
      case 'rating-desc':
        results.sort((a, b) => b.rating - a.rating);
        break;
      case 'discount-desc':
        results.sort((a, b) => b.discount - a.discount);
        break;
      case 'latest':
      default:
        // By default return latest added (simulated by reversing)
        results.reverse();
        break;
    }
  }

  res.json(results);
});

// Create product (Shopkeeper/Admin)
app.post('/api/products', authenticateToken, authorizeRoles('shopkeeper', 'admin'), (req: AuthenticatedRequest, res: Response): void => {
  const { name, brand, description, categoryId, price, discount, stock, unit, rating, image, isAvailable } = req.body;

  if (!name || !brand || !categoryId || price === undefined || stock === undefined) {
    res.status(400).json({ error: 'Required fields missing: name, brand, categoryId, price, stock.' });
    return;
  }

  const newProduct: Product = {
    id: 'prod-' + Date.now(),
    name,
    brand,
    description: description || '',
    categoryId,
    price: parseFloat(price),
    discount: parseFloat(discount || 0),
    stock: parseInt(stock),
    unit: unit || 'kg',
    rating: parseFloat(rating || 4.5),
    image: image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80',
    isAvailable: isAvailable !== undefined ? isAvailable : true
  };

  db.products.push(newProduct);
  saveDb(db);
  res.status(201).json(newProduct);
});

// Edit product (Shopkeeper/Admin)
app.put('/api/products/:id', authenticateToken, authorizeRoles('shopkeeper', 'admin'), (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  const index = db.products.findIndex((p) => p.id === id);

  if (index === -1) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const updatedProduct = {
    ...db.products[index],
    ...req.body,
    price: req.body.price !== undefined ? parseFloat(req.body.price) : db.products[index].price,
    discount: req.body.discount !== undefined ? parseFloat(req.body.discount) : db.products[index].discount,
    stock: req.body.stock !== undefined ? parseInt(req.body.stock) : db.products[index].stock
  };

  db.products[index] = updatedProduct;
  saveDb(db);
  res.json(updatedProduct);
});

// Delete product (Shopkeeper/Admin)
app.delete('/api/products/:id', authenticateToken, authorizeRoles('shopkeeper', 'admin'), (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  const filtered = db.products.filter((p) => p.id !== id);

  if (filtered.length === db.products.length) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  db.products = filtered;
  // Also clean up from user carts and wishlists to prevent orphaned product references
  db.cart = db.cart.filter((c) => c.productId !== id);
  db.wishlist = db.wishlist.filter((w) => w.productId !== id);
  
  saveDb(db);
  res.json({ message: 'Product deleted successfully.' });
});

// ==========================================
// 3. CART & WISHLIST ENDPOINTS
// ==========================================

// Get user's cart
app.get('/api/cart', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const userId = req.user!.id;
  const userCart = db.cart.filter((c) => c.userId === userId);
  res.json(userCart);
});

// Save / Add item to cart
app.post('/api/cart', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const userId = req.user!.id;
  const { productId, quantity } = req.body;

  if (!productId || quantity === undefined) {
    res.status(400).json({ error: 'Product ID and quantity are required.' });
    return;
  }

  const existingItem = db.cart.find((c) => c.userId === userId && c.productId === productId);
  if (existingItem) {
    existingItem.quantity = Math.max(1, quantity);
  } else {
    db.cart.push({
      id: 'cart-' + Date.now() + Math.random().toString(36).substring(2, 6),
      userId,
      productId,
      quantity: Math.max(1, quantity)
    });
  }

  saveDb(db);
  res.json({ message: 'Cart updated successfully', cart: db.cart.filter((c) => c.userId === userId) });
});

// Remove item from cart
app.delete('/api/cart/:productId', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const userId = req.user!.id;
  const { productId } = req.params;

  db.cart = db.cart.filter((c) => !(c.userId === userId && c.productId === productId));
  saveDb(db);
  res.json({ message: 'Item removed from cart', cart: db.cart.filter((c) => c.userId === userId) });
});

// Clear cart
app.post('/api/cart/clear', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const userId = req.user!.id;
  db.cart = db.cart.filter((c) => c.userId !== userId);
  saveDb(db);
  res.json({ message: 'Cart cleared' });
});

// Get user's wishlist
app.get('/api/wishlist', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const userId = req.user!.id;
  const userWish = db.wishlist.filter((w) => w.userId === userId);
  res.json(userWish);
});

// Toggle wishlist item
app.post('/api/wishlist/toggle', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const userId = req.user!.id;
  const { productId } = req.body;

  if (!productId) {
    res.status(400).json({ error: 'Product ID is required.' });
    return;
  }

  const index = db.wishlist.findIndex((w) => w.userId === userId && w.productId === productId);
  if (index !== -1) {
    db.wishlist.splice(index, 1);
    saveDb(db);
    res.json({ message: 'Removed from wishlist', isFavorited: false });
  } else {
    db.wishlist.push({
      id: 'wish-' + Date.now(),
      userId,
      productId
    });
    saveDb(db);
    res.json({ message: 'Added to wishlist', isFavorited: true });
  }
});

// ==========================================
// 4. ADDRESS ENDPOINTS
// ==========================================

app.get('/api/addresses', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  res.json(db.addresses.filter((a) => a.userId === req.user!.id));
});

app.post('/api/addresses', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const userId = req.user!.id;
  const { name, mobile, addressLine, city, pincode, isDefault } = req.body;

  if (!name || !mobile || !addressLine || !city || !pincode) {
    res.status(400).json({ error: 'All fields are required.' });
    return;
  }

  if (isDefault) {
    db.addresses.forEach((a) => {
      if (a.userId === userId) a.isDefault = false;
    });
  }

  const newAddr: Address = {
    id: 'addr-' + Date.now(),
    userId,
    name,
    mobile,
    addressLine,
    city,
    pincode,
    isDefault: isDefault || db.addresses.filter((a) => a.userId === userId).length === 0
  };

  db.addresses.push(newAddr);
  saveDb(db);
  res.status(201).json(newAddr);
});

app.delete('/api/addresses/:id', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  db.addresses = db.addresses.filter((a) => !(a.id === req.params.id && a.userId === req.user!.id));
  saveDb(db);
  res.json({ message: 'Address removed successfully' });
});

// ==========================================
// 5. COUPONS
// ==========================================
app.get('/api/coupons', (req: Request, res: Response): void => {
  res.json(db.coupons);
});

// ==========================================
// 6. ORDER & PAYMENT ENDPOINTS
// ==========================================

// Get orders (Customers get their own, Shopkeepers and Admins get ALL)
app.get('/api/orders', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const user = req.user!;
  if (user.role === 'shopkeeper' || user.role === 'admin') {
    res.json(db.orders);
  } else {
    res.json(db.orders.filter((o) => o.userId === user.id));
  }
});

// Get detailed order items
app.get('/api/orders/:id/items', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  const items = db.orderItems.filter((item) => item.orderId === id);
  res.json(items);
});

// Create dynamic order with instant payment generation
app.post('/api/orders', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const userId = req.user!.id;
  const { cartItems, discount, total, gst, deliveryCharge, grandTotal, paymentMethod, notes, shopUpiQrId } = req.body;

  if (!cartItems || cartItems.length === 0) {
    res.status(400).json({ error: 'Cannot create order with empty cart.' });
    return;
  }

  const orderId = 'MS' + Math.floor(1000 + Math.random() * 9000);
  const paymentId = 'pay-' + Date.now();

  // Create Order
  const newOrder: Order = {
    id: orderId,
    userId,
    status: 'Pending',
    total: parseFloat(total),
    discount: parseFloat(discount || 0),
    gst: parseFloat(gst),
    deliveryCharge: parseFloat(deliveryCharge || 0),
    grandTotal: parseFloat(grandTotal),
    paymentId,
    createdAt: new Date().toISOString(),
    notes: notes || ''
  };

  // Add order items & deduct from inventory stock
  cartItems.forEach((item: any) => {
    const orderItem: OrderItem = {
      id: 'item-' + Math.random().toString(36).substring(2, 9),
      orderId,
      productId: item.productId,
      quantity: item.quantity,
      price: item.price
    };
    db.orderItems.push(orderItem);

    // Deduct stock
    const product = db.products.find((p) => p.id === item.productId);
    if (product) {
      product.stock = Math.max(0, product.stock - item.quantity);
    }
  });

  // Create payment record
  const txnId = generateTxnId();
  
  // Find custom shopkeeper UPI QR
  let payeeUpi = 'manastore@ybl';
  let payeeName = 'ManaStore';
  let customQrImage = '';
  
  if (db.shopUpiQrs && db.shopUpiQrs.length > 0) {
    const selectedQr = shopUpiQrId 
      ? db.shopUpiQrs.find((q) => q.id === shopUpiQrId)
      : db.shopUpiQrs.find((q) => q.isActive);
    if (selectedQr) {
      payeeUpi = selectedQr.upiId;
      payeeName = selectedQr.name;
      customQrImage = selectedQr.qrImage || '';
    }
  }

  const upiUrl = `upi://pay?pa=${payeeUpi}&pn=${encodeURIComponent(payeeName)}&am=${grandTotal}&tr=${txnId}`;
  
  const newPayment: Payment = {
    id: paymentId,
    orderId,
    amount: grandTotal,
    method: paymentMethod || 'QR Code',
    status: 'Success', // Mock payment is instant success
    transactionId: txnId,
    qrCode: upiUrl,
    createdAt: new Date().toISOString(),
    upiId: payeeUpi,
    upiQrImage: customQrImage || undefined
  };

  db.payments.push(newPayment);
  db.orders.push(newOrder);

  // Clear customer cart
  db.cart = db.cart.filter((c) => c.userId !== userId);

  // Send in-app notification
  const customerName = req.user!.name;
  const notificationMsg = `Hello ${customerName},\n\nYour order #${orderId} has been placed successfully!\n\nStatus: Pending packing.\n\nThank you.`;

  db.notifications.push({
    id: 'notif-' + Date.now(),
    userId,
    message: notificationMsg,
    type: 'success',
    isRead: false,
    createdAt: new Date().toISOString()
  });

  saveDb(db);

  res.status(201).json({
    message: 'Order placed successfully',
    order: newOrder,
    payment: newPayment
  });
});

// Update Order Status (Shopkeeper/Admin workflow)
app.put('/api/orders/:id/status', authenticateToken, authorizeRoles('shopkeeper', 'admin'), (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  const { status } = req.body;

  const order = db.orders.find((o) => o.id === id);
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  const allowedStatuses = ['Pending', 'Accepted', 'Preparing', 'Packed', 'Ready for Pickup', 'Collected', 'Rejected'];
  if (!allowedStatuses.includes(status)) {
    res.status(400).json({ error: 'Invalid order status.' });
    return;
  }

  order.status = status;

  // Get customer info
  const customer = db.users.find((u) => u.id === order.userId);
  const customerName = customer ? customer.name : 'Customer';

  // Automatically trigger API notification templates when status transitions
  let messageText = '';
  if (status === 'Accepted') {
    messageText = `Hello ${customerName},\n\nYour order #${order.id} has been accepted by Mana Store. The shopkeeper has started packing it.\n\nThank you.`;
  } else if (status === 'Preparing') {
    messageText = `Hello ${customerName},\n\nYour order #${order.id} is being prepared. We are collecting the items for you.\n\nThank you.`;
  } else if (status === 'Packed') {
    messageText = `Hello ${customerName},\n\nYour order #${order.id} has been packed successfully.\n\nPlease visit Mana Store to collect your groceries.\n\nThank you.`;
    // Trigger SMS and Email simulation logs (API ready)
    console.log(`[SMS SENDER] Sending to ${customer?.mobile || 'N/A'}: "${messageText}"`);
    console.log(`[EMAIL SENDER] Sending to ${customer?.email || 'N/A'}: "${messageText}"`);
  } else if (status === 'Ready for Pickup') {
    messageText = `Hello ${customerName},\n\nYour order #${order.id} is ready for pick up. Skip the queue and collect it at the counter!\n\nThank you.`;
  } else if (status === 'Collected') {
    messageText = `Hello ${customerName},\n\nYour order #${order.id} was picked up successfully. Thank you for shopping with Mana Store!`;
  } else if (status === 'Rejected') {
    messageText = `Hello ${customerName},\n\nYour order #${order.id} was cancelled or items are out of stock. A refund has been issued if applicable.`;
  }

  if (messageText) {
    db.notifications.push({
      id: 'notif-' + Date.now(),
      userId: order.userId,
      message: messageText,
      type: status === 'Rejected' ? 'warning' : 'success',
      isRead: false,
      createdAt: new Date().toISOString()
    });
  }

  saveDb(db);
  res.json({ message: `Order status updated to ${status}`, order });
});

// ==========================================
// 7. NOTIFICATIONS ENDPOINTS
// ==========================================

// Get user notifications
app.get('/api/notifications', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  res.json(db.notifications.filter((n) => n.userId === req.user!.id));
});

// Mark notification as read
app.post('/api/notifications/:id/read', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const notif = db.notifications.find((n) => n.id === req.params.id && n.userId === req.user!.id);
  if (notif) {
    notif.isRead = true;
    saveDb(db);
  }
  res.json({ message: 'Notification marked as read' });
});

// Mark all notifications as read
app.post('/api/notifications/read-all', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  db.notifications.forEach((n) => {
    if (n.userId === req.user!.id) n.isRead = true;
  });
  saveDb(db);
  res.json({ message: 'All notifications marked as read' });
});

// ==========================================
// 8. CUSTOMER SUPPORT ENDPOINTS
// ==========================================

// Create support ticket
app.post('/api/support/tickets', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const userId = req.user!.id;
  const { subject, message } = req.body;

  if (!subject || !message) {
    res.status(400).json({ error: 'Subject and message are required.' });
    return;
  }

  const ticket: SupportTicket = {
    id: 'ticket-' + Date.now(),
    userId,
    subject,
    message,
    status: 'Open',
    createdAt: new Date().toISOString()
  };

  db.supportTickets.push(ticket);
  saveDb(db);
  res.status(201).json(ticket);
});

// Get user's tickets
app.get('/api/support/tickets', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const user = req.user!;
  if (user.role === 'shopkeeper' || user.role === 'admin') {
    res.json(db.supportTickets);
  } else {
    res.json(db.supportTickets.filter((t) => t.userId === user.id));
  }
});

// Reply to ticket (Shopkeeper/Admin)
app.put('/api/support/tickets/:id/reply', authenticateToken, authorizeRoles('shopkeeper', 'admin'), (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  const { reply } = req.body;

  const ticket = db.supportTickets.find((t) => t.id === id);
  if (!ticket) {
    res.status(404).json({ error: 'Ticket not found.' });
    return;
  }

  ticket.reply = reply;
  ticket.status = 'Resolved';

  // Send in-app notification to client
  db.notifications.push({
    id: 'notif-' + Date.now(),
    userId: ticket.userId,
    message: `Your support ticket regarding "${ticket.subject}" has been answered:\n\n"${reply}"`,
    type: 'info',
    isRead: false,
    createdAt: new Date().toISOString()
  });

  saveDb(db);
  res.json(ticket);
});

// ==========================================
// 9. DASHBOARD STATS (Shopkeeper & Admin)
// ==========================================
app.get('/api/dashboard/stats', authenticateToken, authorizeRoles('shopkeeper', 'admin'), (req: AuthenticatedRequest, res: Response): void => {
  const orders = db.orders;
  const products = db.products;
  const users = db.users;

  // Revenue (only from successful/unrejected orders)
  const nonRejectedOrders = orders.filter((o) => o.status !== 'Rejected');
  const revenue = nonRejectedOrders.reduce((sum, o) => sum + o.grandTotal, 0);

  // Today's orders count
  const todayStr = new Date().toISOString().substring(0, 10);
  const todaysOrders = orders.filter((o) => o.createdAt.startsWith(todayStr));

  // Count by status
  const pendingOrdersCount = orders.filter((o) => o.status === 'Pending').length;
  const packedOrdersCount = orders.filter((o) => o.status === 'Packed').length;
  const completedOrdersCount = orders.filter((o) => o.status === 'Collected').length;

  // Low Stock Alerts (Stock < 10)
  const lowStockAlerts = products.filter((p) => p.stock < 10).map((p) => ({
    id: p.id,
    name: p.name,
    stock: p.stock,
    unit: p.unit
  }));

  // Top selling products count (mock analysis by parsing orderItems)
  const productSales: Record<string, number> = {};
  db.orderItems.forEach((item) => {
    productSales[item.productId] = (productSales[item.productId] || 0) + item.quantity;
  });

  const topSellingProducts = Object.entries(productSales)
    .map(([productId, qty]) => {
      const p = products.find((prod) => prod.id === productId);
      return {
        id: productId,
        name: p ? p.name : 'Unknown Product',
        salesCount: qty,
        price: p ? p.price : 0
      };
    })
    .sort((a, b) => b.salesCount - a.salesCount)
    .slice(0, 5);

  res.json({
    revenue,
    totalOrders: orders.length,
    todaysOrdersCount: todaysOrders.length,
    pendingOrdersCount,
    packedOrdersCount,
    completedOrdersCount,
    lowStockCount: lowStockAlerts.length,
    lowStockAlerts,
    topSellingProducts,
    totalUsers: users.length,
    totalProducts: products.length
  });
});

// ==========================================
// 10. SYSTEM USERS MANAGEMENT (Admin)
// ==========================================
app.get('/api/admin/users', authenticateToken, authorizeRoles('admin'), (req: AuthenticatedRequest, res: Response): void => {
  res.json(db.users.map((u) => ({
    id: u.id,
    name: u.name,
    mobile: u.mobile,
    email: u.email,
    role: u.role,
    createdAt: u.createdAt
  })));
});

app.put('/api/admin/users/:id/role', authenticateToken, authorizeRoles('admin'), (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  const { role } = req.body;

  if (!['customer', 'shopkeeper', 'admin'].includes(role)) {
    res.status(400).json({ error: 'Invalid role.' });
    return;
  }

  const user = db.users.find((u) => u.id === id);
  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }

  user.role = role;
  saveDb(db);
  res.json({ message: 'User role updated successfully', user });
});

// ==========================================
// VITE DEV SERVER / PRODUCTION CONFIGURATION
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Mana Store Server] Live on http://localhost:${PORT}`);
  });
}

startServer();
