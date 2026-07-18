import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

const DB_PATH = path.join(process.cwd(), 'db_store.json');

export interface User {
  id: string;
  name: string;
  mobile: string;
  email: string;
  passwordHash: string;
  role: 'customer' | 'shopkeeper' | 'admin';
  createdAt: string;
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
  discount: number; // percentage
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

export interface DbSchema {
  users: User[];
  categories: Category[];
  products: Product[];
  orders: Order[];
  orderItems: OrderItem[];
  payments: Payment[];
  cart: CartItem[];
  wishlist: WishlistItem[];
  notifications: Notification[];
  supportTickets: SupportTicket[];
  addresses: Address[];
  coupons: Coupon[];
  shopUpiQrs?: ShopUpiQr[];
  isStoreOpen?: boolean;
}

const DEFAULT_COUPONS: Coupon[] = [
  { code: 'FESTIVE15', discountPercent: 15, minSpend: 500 },
  { code: 'MANA50', discountPercent: 10, minSpend: 300 },
  { code: 'FREESHIP', discountPercent: 5, minSpend: 200 }
];

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Rice', icon: 'Rice' },
  { id: 'cat-2', name: 'Pulses', icon: 'Beans' },
  { id: 'cat-3', name: 'Cooking Oils', icon: 'Droplet' },
  { id: 'cat-4', name: 'Flour', icon: 'Grain' },
  { id: 'cat-5', name: 'Dairy', icon: 'Milk' },
  { id: 'cat-6', name: 'Fruits', icon: 'Apple' },
  { id: 'cat-7', name: 'Vegetables', icon: 'Carrot' },
  { id: 'cat-8', name: 'Snacks', icon: 'Cookie' },
  { id: 'cat-9', name: 'Soft Drinks', icon: 'Coffee' },
  { id: 'cat-10', name: 'Biscuits & Chocolates', icon: 'Candy' },
  { id: 'cat-11', name: 'Cleaning & Detergents', icon: 'Sparkles' },
  { id: 'cat-12', name: 'Personal Care', icon: 'Smile' },
  { id: 'cat-13', name: 'Dry Fruits & Spices', icon: 'Nut' }
];

const DEFAULT_PRODUCTS: Product[] = [
  // Rice & Flour
  {
    id: 'prod-1',
    name: 'Premium Basmati Rice',
    brand: 'India Gate',
    description: 'Aromatic extra-long grain basmati rice, aged for 2 years for perfect fluffiness.',
    categoryId: 'cat-1',
    price: 150,
    discount: 10,
    stock: 50,
    unit: '1 kg',
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
    isAvailable: true
  },
  {
    id: 'prod-2',
    name: 'Sona Masoori Rice',
    brand: 'Fortune',
    description: 'Lightweight and aromatic medium grain rice. Ideal for daily consumption.',
    categoryId: 'cat-1',
    price: 65,
    discount: 5,
    stock: 120,
    unit: '5 kg',
    rating: 4.5,
    image: 'https://images.unsplash.com/photo-1516685018646-549198525c1b?auto=format&fit=crop&w=600&q=80',
    isAvailable: true
  },
  {
    id: 'prod-3',
    name: 'Chana Dal',
    brand: 'Tata Sampann',
    description: 'Unpolished, rich in protein, sourced from organic farms.',
    categoryId: 'cat-2',
    price: 90,
    discount: 8,
    stock: 80,
    unit: '1 kg',
    rating: 4.6,
    image: 'https://images.unsplash.com/photo-1545114197-21c2764b368f?auto=format&fit=crop&w=600&q=80',
    isAvailable: true
  },
  {
    id: 'prod-4',
    name: 'Toor Dal',
    brand: 'Organic Tattva',
    description: 'Rich in dietary fiber and delicious flavor, authentic taste.',
    categoryId: 'cat-2',
    price: 160,
    discount: 12,
    stock: 45,
    unit: '1 kg',
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1545114197-21c2764b368f?auto=format&fit=crop&w=600&q=80',
    isAvailable: true
  },
  // Oils
  {
    id: 'prod-5',
    name: 'Refined Sunflower Oil',
    brand: 'Fortune',
    description: 'Light, healthy and easy to digest, rich in vitamins A & D.',
    categoryId: 'cat-3',
    price: 145,
    discount: 15,
    stock: 90,
    unit: '1 Litre',
    rating: 4.4,
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80',
    isAvailable: true
  },
  {
    id: 'prod-6',
    name: 'Cold Pressed Mustard Oil',
    brand: 'Patanjali',
    description: 'Traditionally extracted oil with high pungency and robust taste.',
    categoryId: 'cat-3',
    price: 180,
    discount: 5,
    stock: 35,
    unit: '1 Litre',
    rating: 4.5,
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80',
    isAvailable: true
  },
  // Flour
  {
    id: 'prod-7',
    name: 'Chakki Fresh Atta',
    brand: 'Aashirvaad',
    description: '100% whole wheat flour, stone ground to perfection for soft rotis.',
    categoryId: 'cat-4',
    price: 260,
    discount: 8,
    stock: 150,
    unit: '5 kg',
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
    isAvailable: true
  },
  // Dairy
  {
    id: 'prod-8',
    name: 'Fresh Paneer',
    brand: 'Amul',
    description: 'Soft and hygienic block cottage cheese, packed with freshness.',
    categoryId: 'cat-5',
    price: 90,
    discount: 5,
    stock: 30,
    unit: '200g',
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
    isAvailable: true
  },
  {
    id: 'prod-9',
    name: 'Pure Cow Ghee',
    brand: 'Amul',
    description: 'Rich aroma and taste, granulated texture, great for immune system.',
    categoryId: 'cat-5',
    price: 650,
    discount: 10,
    stock: 40,
    unit: '1 Litre',
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=600&q=80',
    isAvailable: true
  },
  // Fruits & Veg
  {
    id: 'prod-10',
    name: 'Fresh Shimla Apples',
    brand: 'Local Farm',
    description: 'Sweet, crisp, and direct from orchards of Shimla.',
    categoryId: 'cat-6',
    price: 180,
    discount: 15,
    stock: 60,
    unit: '1 kg',
    rating: 4.6,
    image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80',
    isAvailable: true
  },
  {
    id: 'prod-11',
    name: 'Organic Onions',
    brand: 'Local Farm',
    description: 'Fresh red onions with sharp flavor, essential for Indian cooking.',
    categoryId: 'cat-7',
    price: 35,
    discount: 0,
    stock: 200,
    unit: '1 kg',
    rating: 4.3,
    image: 'https://images.unsplash.com/photo-1508747703725-719777637510?auto=format&fit=crop&w=600&q=80',
    isAvailable: true
  },
  {
    id: 'prod-12',
    name: 'Fresh Potatoes',
    brand: 'Local Farm',
    description: 'Starchy and premium potatoes sourced from fertile soil.',
    categoryId: 'cat-7',
    price: 30,
    discount: 10,
    stock: 250,
    unit: '1 kg',
    rating: 4.4,
    image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80',
    isAvailable: true
  },
  // Snacks & Biscuits
  {
    id: 'prod-13',
    name: 'Marie Gold Biscuits',
    brand: 'Britannia',
    description: 'Crunchy and light tea-time partner, packed with vitamins and minerals.',
    categoryId: 'cat-10',
    price: 30,
    discount: 5,
    stock: 100,
    unit: '250g',
    rating: 4.5,
    image: 'https://images.unsplash.com/photo-1558961309-dbdf44783308?auto=format&fit=crop&w=600&q=80',
    isAvailable: true
  },
  {
    id: 'prod-14',
    name: 'Aloo Bhujia',
    brand: 'Haldiram’s',
    description: 'Spicy potato mint noodles, classic crispy and savory Indian snack.',
    categoryId: 'cat-8',
    price: 110,
    discount: 12,
    stock: 80,
    unit: '400g',
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?auto=format&fit=crop&w=600&q=80',
    isAvailable: true
  },
  // Cleaning / Household
  {
    id: 'prod-15',
    name: 'Dishwash Liquid Gel',
    brand: 'Vim',
    description: 'Power of 100 lemons, cuts grease instantly with pleasant lemon fragrance.',
    categoryId: 'cat-11',
    price: 115,
    discount: 10,
    stock: 65,
    unit: '500ml',
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1585832770485-e38e5331b092?auto=format&fit=crop&w=600&q=80',
    isAvailable: true
  },
  // Spices & Dry Fruits
  {
    id: 'prod-16',
    name: 'Premium California Almonds',
    brand: 'Happilo',
    description: '100% natural and crunchy raw almonds, direct from California orchards.',
    categoryId: 'cat-13',
    price: 420,
    discount: 20,
    stock: 45,
    unit: '500g',
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1508061253366-f7da158b6cd4?auto=format&fit=crop&w=600&q=80',
    isAvailable: true
  },
  {
    id: 'prod-17',
    name: 'Turmeric Powder (Haldi)',
    brand: 'Catch',
    description: 'Rich golden-yellow turmeric powder with high curcumin content.',
    categoryId: 'cat-13',
    price: 32,
    discount: 5,
    stock: 95,
    unit: '200g',
    rating: 4.6,
    image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80',
    isAvailable: true
  }
];

export function initDb(): DbSchema {
  if (fs.existsSync(DB_PATH)) {
    try {
      const content = fs.readFileSync(DB_PATH, 'utf-8');
      const data = JSON.parse(content) as DbSchema;
      let updated = false;
      if (!data.shopUpiQrs) {
        data.shopUpiQrs = [
          {
            id: 'upi-1',
            name: 'Primary GPay / PhonePe',
            upiId: 'manastore@ybl',
            isActive: true,
            createdAt: new Date().toISOString()
          },
          {
            id: 'upi-2',
            name: 'Backup Shopkeeper QR',
            upiId: 'ramesh.keeper@okaxis',
            isActive: false,
            createdAt: new Date().toISOString()
          }
        ];
        updated = true;
      }
      if (data.isStoreOpen === undefined) {
        data.isStoreOpen = true;
        updated = true;
      }
      if (updated) {
        fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
      }
      return data;
    } catch (e) {
      console.error('Error reading DB, resetting database', e);
    }
  }

  // Create default db
  const defaultDb: DbSchema = {
    isStoreOpen: true,
    users: [
      {
        id: 'user-admin',
        name: 'Mana Admin',
        mobile: '9999999999',
        email: 'admin@manastore.com',
        passwordHash: bcrypt.hashSync('admin123', 10),
        role: 'admin',
        createdAt: new Date().toISOString()
      },
      {
        id: 'user-shopkeeper',
        name: 'Ramesh shopkeeper',
        mobile: '9876543210',
        email: 'shopkeeper@manastore.com',
        passwordHash: bcrypt.hashSync('shop123', 10),
        role: 'shopkeeper',
        createdAt: new Date().toISOString()
      },
      {
        id: 'user-customer',
        name: 'Pavan Kumar',
        mobile: '1234567890',
        email: 'customer@manastore.com',
        passwordHash: bcrypt.hashSync('customer123', 10),
        role: 'customer',
        createdAt: new Date().toISOString()
      }
    ],
    categories: DEFAULT_CATEGORIES,
    products: DEFAULT_PRODUCTS,
    orders: [
      {
        id: 'MS1025',
        userId: 'user-customer',
        status: 'Packed',
        total: 395,
        discount: 30,
        gst: 18.25,
        deliveryCharge: 0,
        grandTotal: 383.25,
        paymentId: 'pay-1025',
        createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(), // 4 hours ago
        notes: 'Please pack in eco-friendly bags.'
      },
      {
        id: 'MS1026',
        userId: 'user-customer',
        status: 'Pending',
        total: 180,
        discount: 27,
        gst: 8.5,
        deliveryCharge: 15,
        grandTotal: 176.5,
        paymentId: 'pay-1026',
        createdAt: new Date().toISOString(),
        notes: ''
      }
    ],
    orderItems: [
      {
        id: 'item-1',
        orderId: 'MS1025',
        productId: 'prod-1', // Basmati Rice 150
        quantity: 1,
        price: 150
      },
      {
        id: 'item-2',
        orderId: 'MS1025',
        productId: 'prod-7', // Atta 260
        quantity: 1,
        price: 260
      },
      {
        id: 'item-3',
        orderId: 'MS1026',
        productId: 'prod-10', // Shimla apples 180
        quantity: 1,
        price: 180
      }
    ],
    payments: [
      {
        id: 'pay-1025',
        orderId: 'MS1025',
        amount: 383.25,
        method: 'QR Code',
        status: 'Success',
        transactionId: 'TXN987654321A',
        qrCode: 'upi://pay?pa=manastore@ybl&pn=ManaStore&am=383.25&tr=TXN987654321A',
        createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString()
      },
      {
        id: 'pay-1026',
        orderId: 'MS1026',
        amount: 176.5,
        method: 'GPay',
        status: 'Success',
        transactionId: 'TXN987654322B',
        qrCode: 'upi://pay?pa=manastore@ybl&pn=ManaStore&am=176.5&tr=TXN987654322B',
        createdAt: new Date().toISOString()
      }
    ],
    cart: [],
    wishlist: [
      {
        id: 'wish-1',
        userId: 'user-customer',
        productId: 'prod-9'
      }
    ],
    notifications: [
      {
        id: 'notif-1',
        userId: 'user-customer',
        message: 'Hello Pavan,\n\nYour order #MS1025 has been packed successfully.\n\nPlease visit Mana Store to collect your groceries.\n\nThank you.',
        type: 'success',
        isRead: false,
        createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString() // 10 min ago
      },
      {
        id: 'notif-2',
        userId: 'user-customer',
        message: 'Welcome to Mana Store! Explore fresh grains, pulses, dairy and daily essentials at great prices.',
        type: 'info',
        isRead: true,
        createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString()
      }
    ],
    supportTickets: [
      {
        id: 'ticket-1',
        userId: 'user-customer',
        subject: 'UPI Payment issue',
        message: 'My UPI transaction succeeded but the order was showing pending initially. It is fixed now, but wanted to let you know.',
        status: 'Resolved',
        reply: 'Thank you for bringing this to our notice! We have speeded up our transaction callback triggers.',
        createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
      }
    ],
    addresses: [
      {
        id: 'addr-1',
        userId: 'user-customer',
        name: 'Pavan Kumar Home',
        mobile: '1234567890',
        addressLine: 'Flat 405, Green Glen Layout, Outer Ring Road',
        city: 'Bangalore',
        pincode: '560103',
        isDefault: true
      }
    ],
    coupons: DEFAULT_COUPONS,
    shopUpiQrs: [
      {
        id: 'upi-1',
        name: 'Primary GPay / PhonePe',
        upiId: 'manastore@ybl',
        isActive: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'upi-2',
        name: 'Backup Shopkeeper QR',
        upiId: 'ramesh.keeper@okaxis',
        isActive: false,
        createdAt: new Date().toISOString()
      }
    ]
  };

  fs.writeFileSync(DB_PATH, JSON.stringify(defaultDb, null, 2), 'utf-8');
  return defaultDb;
}

export function saveDb(data: DbSchema): void {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}
