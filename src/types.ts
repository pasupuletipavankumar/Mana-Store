export interface User {
  id: string;
  name: string;
  mobile: string;
  email: string;
  role: 'customer' | 'shopkeeper' | 'admin';
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  image?: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  description: string;
  categoryId: string;
  price: number;
  discount: number;
  stock: number;
  unit: string;
  rating: number;
  image: string;
  isAvailable: boolean;
}

export interface Order {
  id: string;
  userId: string;
  status: 'Pending' | 'Accepted' | 'Preparing' | 'Packed' | 'Ready for Pickup' | 'Collected' | 'Rejected';
  total: number;
  discount: number;
  gst: number;
  deliveryCharge: number;
  grandTotal: number;
  paymentId?: string;
  createdAt: string;
  notes?: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  price: number;
}

export interface Payment {
  id: string;
  orderId: string;
  amount: number;
  method: 'GPay' | 'PhonePe' | 'Paytm' | 'BHIM UPI' | 'QR Code';
  status: 'Pending' | 'Success' | 'Failed';
  transactionId: string;
  qrCode: string;
  createdAt: string;
  upiQrImage?: string;
  upiId?: string;
}

export interface CartItem {
  id: string;
  userId: string;
  productId: string;
  quantity: number;
}

export interface WishlistItem {
  id: string;
  userId: string;
  productId: string;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'alert';
  isRead: boolean;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  subject: string;
  message: string;
  status: 'Open' | 'Resolved';
  reply?: string;
  createdAt: string;
}

export interface Address {
  id: string;
  userId: string;
  name: string;
  mobile: string;
  addressLine: string;
  city: string;
  pincode: string;
  isDefault: boolean;
}

export interface Coupon {
  code: string;
  discountPercent: number;
  minSpend: number;
}

export interface ShopUpiQr {
  id: string;
  name: string;
  upiId: string;
  qrImage?: string;
  isActive: boolean;
  createdAt: string;
}

