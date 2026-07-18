import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext.js';
import { api } from '../lib/api.js';
import { Order, Product, Category, SupportTicket } from '../types.js';
import {
  TrendingUp,
  Package,
  AlertOctagon,
  Award,
  CheckCircle,
  FileText,
  Trash,
  Edit3,
  Plus,
  RefreshCw,
  Clock,
  Sparkles,
  HelpCircle,
  Eye,
  Check,
  Upload,
  Image as ImageIcon,
  X,
  QrCode,
  Power,
  AlertTriangle
} from 'lucide-react';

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

const getCategoryImgHelper = (catId: string, catName: string) => {
  if (categoryImageMap[catId]) return categoryImageMap[catId];
  const nameLower = catName.toLowerCase();
  if (nameLower.includes('rice') || nameLower.includes('grain')) return categoryImageMap['cat-1'];
  if (nameLower.includes('pulse') || nameLower.includes('bean') || nameLower.includes('dal')) return categoryImageMap['cat-2'];
  if (nameLower.includes('oil') || nameLower.includes('ghee')) return categoryImageMap['cat-3'];
  if (nameLower.includes('flour') || nameLower.includes('atta') || nameLower.includes('powder')) return categoryImageMap['cat-4'];
  if (nameLower.includes('milk') || nameLower.includes('dairy') || nameLower.includes('cheese') || nameLower.includes('paneer')) return categoryImageMap['cat-5'];
  if (nameLower.includes('fruit') || nameLower.includes('apple') || nameLower.includes('banana')) return categoryImageMap['cat-6'];
  if (nameLower.includes('veg') || nameLower.includes('onion') || nameLower.includes('potato')) return categoryImageMap['cat-7'];
  if (nameLower.includes('snack') || nameLower.includes('chip') || nameLower.includes('namkeen')) return categoryImageMap['cat-8'];
  if (nameLower.includes('drink') || nameLower.includes('juice') || nameLower.includes('cola') || nameLower.includes('soda')) return categoryImageMap['cat-9'];
  if (nameLower.includes('biscuit') || nameLower.includes('chocolate') || nameLower.includes('cookie') || nameLower.includes('sweet')) return categoryImageMap['cat-10'];
  if (nameLower.includes('clean') || nameLower.includes('detergent') || nameLower.includes('soap')) return categoryImageMap['cat-11'];
  if (nameLower.includes('shampoo') || nameLower.includes('care')) return categoryImageMap['cat-12'];
  if (nameLower.includes('spice') || nameLower.includes('masala') || nameLower.includes('dry')) return categoryImageMap['cat-13'];
  return 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=120&auto=format&fit=crop&q=80';
};

export const ShopkeeperDashboard: React.FC = () => {
  const {
    products,
    categories,
    orders,
    tickets,
    updateOrderStatus,
    replyToSupportTicket,
    refreshCatalog,
    refreshOrders,
    refreshTickets,
    refreshStats,
    showToast,
    isStoreOpen,
    updateStoreStatus,
    user
  } = useApp();

  const [activeTab, setActiveTab] = useState<'queue' | 'inventory' | 'categories' | 'support' | 'upi'>('queue');

  // Stats State
  const [stats, setStats] = useState<any>({
    revenue: 0,
    totalOrders: 0,
    todaysOrdersCount: 0,
    pendingOrdersCount: 0,
    packedOrdersCount: 0,
    completedOrdersCount: 0,
    lowStockCount: 0,
    lowStockAlerts: [],
    topSellingProducts: [],
    totalUsers: 0,
    totalProducts: 0
  });

  // Filter queue state
  const [queueFilter, setQueueFilter] = useState<Order['status'] | 'All'>('All');

  // Product form states
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [pName, setPName] = useState('');
  const [pBrand, setPBrand] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pCatId, setPCatId] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pDiscount, setPDiscount] = useState('');
  const [pStock, setPStock] = useState('');
  const [pUnit, setPUnit] = useState('');
  const [pImage, setPImage] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Editing product inline states
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editStock, setEditStock] = useState('');
  const [editPrice, setEditPrice] = useState('');

  // Support ticket replies state
  const [ticketReplies, setTicketReplies] = useState<Record<string, string>>({});

  // Category Form State
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('Box');
  const [newCatImage, setNewCatImage] = useState('');
  const [newCatImagePreview, setNewCatImagePreview] = useState<string | null>(null);
  const [isDraggingCat, setIsDraggingCat] = useState(false);

  // Category Edit State
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatIcon, setEditCatIcon] = useState('Box');
  const [editCatImage, setEditCatImage] = useState('');
  const [editCatImagePreview, setEditCatImagePreview] = useState<string | null>(null);
  const [isDraggingEditCat, setIsDraggingEditCat] = useState(false);

  // UPI QR Management State
  const [shopUpiQrs, setShopUpiQrs] = useState<any[]>([]);
  const [newUpiName, setNewUpiName] = useState('');
  const [newUpiId, setNewUpiId] = useState('');
  const [newUpiImage, setNewUpiImage] = useState('');
  const [newUpiImagePreview, setNewUpiImagePreview] = useState<string | null>(null);
  const [isDraggingUpi, setIsDraggingUpi] = useState(false);

  // UPI QR Edit State
  const [editingUpiId, setEditingUpiId] = useState<string | null>(null);
  const [editUpiName, setEditUpiName] = useState('');
  const [editUpiIdVal, setEditUpiIdVal] = useState('');
  const [editUpiImage, setEditUpiImage] = useState('');
  const [editUpiImagePreview, setEditUpiImagePreview] = useState<string | null>(null);
  const [isDraggingEditUpi, setIsDraggingEditUpi] = useState(false);

  const fetchUpiQrs = async () => {
    try {
      const res = await api.get('/api/shop-upi-qrs');
      setShopUpiQrs(res || []);
    } catch (err) {
      console.error('Error fetching UPI QRs:', err);
    }
  };

  const handleUpiFileChange = (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file only.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image size must be less than 5MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result as string;
      setNewUpiImage(base64String);
      setNewUpiImagePreview(base64String);
    };
    reader.onerror = () => {
      showToast('Error reading image file.', 'error');
    };
    reader.readAsDataURL(file);
  };

  const handleEditUpiFileChange = (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file only.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image size must be less than 5MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result as string;
      setEditUpiImage(base64String);
      setEditUpiImagePreview(base64String);
    };
    reader.onerror = () => {
      showToast('Error reading image file.', 'error');
    };
    reader.readAsDataURL(file);
  };

  const fetchStatsData = async () => {
    const data = await refreshStats();
    if (data) setStats(data);
  };

  const handleRefreshAll = async () => {
    await refreshOrders();
    await refreshCatalog();
    await refreshTickets();
    await fetchStatsData();
    await fetchUpiQrs();
    showToast('Dashboard stats updated!', 'success');
  };

  useEffect(() => {
    handleRefreshAll();
  }, [activeTab]);

  // Handle Order State Machine progression
  const handleProgressOrder = async (orderId: string, currentStatus: Order['status']) => {
    let nextStatus: Order['status'] = 'Pending';
    if (currentStatus === 'Pending') nextStatus = 'Accepted';
    else if (currentStatus === 'Accepted') nextStatus = 'Preparing';
    else if (currentStatus === 'Preparing') nextStatus = 'Packed';
    else if (currentStatus === 'Packed') nextStatus = 'Ready for Pickup';
    else if (currentStatus === 'Ready for Pickup') nextStatus = 'Collected';

    await updateOrderStatus(orderId, nextStatus);
    await handleRefreshAll();
  };

  const handleRejectOrder = async (orderId: string) => {
    if (window.confirm('Are you sure you want to REJECT this customer order?')) {
      await updateOrderStatus(orderId, 'Rejected');
      await handleRefreshAll();
    }
  };

  // Handle file selection and conversion to base64
  const handleFileChange = (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file only.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image size must be less than 5MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result as string;
      setPImage(base64String);
      setImagePreview(base64String);
    };
    reader.onerror = () => {
      showToast('Error reading image file.', 'error');
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  // Add Product Submit
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName || !pBrand || !pCatId || !pPrice || !pStock) {
      showToast('Please fill out all mandatory product fields.', 'error');
      return;
    }

    try {
      await api.post('/api/products', {
        name: pName,
        brand: pBrand,
        description: pDesc,
        categoryId: pCatId,
        price: pPrice,
        discount: pDiscount || 0,
        stock: pStock,
        unit: pUnit || 'kg',
        image: pImage
      });

      showToast('Product added to catalog successfully!', 'success');
      // Reset form
      setPName('');
      setPBrand('');
      setPDesc('');
      setPCatId('');
      setPPrice('');
      setPDiscount('');
      setPStock('');
      setPUnit('');
      setPImage('');
      setImagePreview(null);
      setShowAddProduct(false);
      await handleRefreshAll();
    } catch (err: any) {
      showToast(err.message || 'Error creating product', 'error');
    }
  };

  // Inline Stock & Price Update
  const handleSaveInlineEdit = async (productId: string) => {
    try {
      await api.put(`/api/products/${productId}`, {
        stock: editStock,
        price: editPrice
      });
      showToast('Product inventory parameters updated', 'success');
      setEditingProductId(null);
      await handleRefreshAll();
    } catch (err: any) {
      showToast(err.message || 'Error updating product', 'error');
    }
  };

  // Toggle availability checkbox
  const handleToggleAvailability = async (productId: string, isAvailable: boolean) => {
    try {
      await api.put(`/api/products/${productId}`, { isAvailable: !isAvailable });
      showToast('Availability status updated', 'success');
      await handleRefreshAll();
    } catch (err) {
      console.error(err);
    }
  };

  // Delete product
  const handleDeleteProduct = async (productId: string) => {
    try {
      await api.delete(`/api/products/${productId}`);
      showToast('Product deleted from store catalog', 'info');
      await handleRefreshAll();
    } catch (err: any) {
      showToast(err.message || 'Error deleting product', 'error');
    }
  };

  // Submit reply to user ticket
  const handleReplyTicket = async (ticketId: string) => {
    const replyText = ticketReplies[ticketId];
    if (!replyText || !replyText.trim()) return;

    await replyToSupportTicket(ticketId, replyText);
    setTicketReplies((prev) => ({ ...prev, [ticketId]: '' }));
    await handleRefreshAll();
  };

  // Handle Category file selection
  const handleCatFileChange = (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file only.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image size must be less than 5MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result as string;
      setNewCatImage(base64String);
      setNewCatImagePreview(base64String);
    };
    reader.onerror = () => {
      showToast('Error reading image file.', 'error');
    };
    reader.readAsDataURL(file);
  };

  // Handle Edit Category file selection
  const handleEditCatFileChange = (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file only.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image size must be less than 5MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result as string;
      setEditCatImage(base64String);
      setEditCatImagePreview(base64String);
    };
    reader.onerror = () => {
      showToast('Error reading image file.', 'error');
    };
    reader.readAsDataURL(file);
  };

  // Add Category Submit
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      await api.post('/api/categories', {
        name: newCatName,
        icon: newCatIcon,
        image: newCatImage
      });
      showToast('Category created successfully!', 'success');
      setNewCatName('');
      setNewCatImage('');
      setNewCatImagePreview(null);
      await handleRefreshAll();
    } catch (err: any) {
      showToast(err.message || 'Error creating category', 'error');
    }
  };

  // Edit Category Submit
  const handleEditCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategoryId || !editCatName.trim()) return;
    try {
      await api.put(`/api/categories/${editingCategoryId}`, {
        name: editCatName,
        icon: editCatIcon,
        image: editCatImage
      });
      showToast('Category updated successfully!', 'success');
      setEditingCategoryId(null);
      setEditCatName('');
      setEditCatImage('');
      setEditCatImagePreview(null);
      await handleRefreshAll();
    } catch (err: any) {
      showToast(err.message || 'Error updating category', 'error');
    }
  };

  // Delete Category Submit
  const handleDeleteCategory = async (categoryId: string) => {
    if (window.confirm('Are you sure you want to delete this category? Any associated products will remain but their category filter might change.')) {
      try {
        await api.delete(`/api/categories/${categoryId}`);
        showToast('Category deleted successfully', 'info');
        await handleRefreshAll();
      } catch (err: any) {
        showToast(err.message || 'Error deleting category', 'error');
      }
    }
  };

  // Add UPI QR Submit
  const handleAddUpiQr = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUpiName.trim() || !newUpiId.trim()) {
      showToast('Name and UPI ID are required', 'error');
      return;
    }
    try {
      await api.post('/api/shop-upi-qrs', {
        name: newUpiName,
        upiId: newUpiId,
        qrImage: newUpiImage,
        isActive: true
      });
      showToast('UPI QR Code added successfully!', 'success');
      setNewUpiName('');
      setNewUpiId('');
      setNewUpiImage('');
      setNewUpiImagePreview(null);
      await handleRefreshAll();
    } catch (err: any) {
      showToast(err.message || 'Error adding UPI QR Code', 'error');
    }
  };

  // Edit UPI QR Submit
  const handleEditUpiQr = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUpiId || !editUpiName.trim() || !editUpiIdVal.trim()) return;
    try {
      await api.put(`/api/shop-upi-qrs/${editingUpiId}`, {
        name: editUpiName,
        upiId: editUpiIdVal,
        qrImage: editUpiImage
      });
      showToast('UPI QR Code updated successfully!', 'success');
      setEditingUpiId(null);
      setEditUpiName('');
      setEditUpiIdVal('');
      setEditUpiImage('');
      setEditUpiImagePreview(null);
      await handleRefreshAll();
    } catch (err: any) {
      showToast(err.message || 'Error updating UPI QR Code', 'error');
    }
  };

  // Toggle UPI QR Active Status
  const handleToggleUpiQrActive = async (id: string) => {
    try {
      await api.put(`/api/shop-upi-qrs/${id}/toggle`, {});
      showToast('UPI QR active status updated!', 'success');
      await handleRefreshAll();
    } catch (err: any) {
      showToast(err.message || 'Error toggling UPI status', 'error');
    }
  };

  // Delete UPI QR Submit
  const handleDeleteUpiQr = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this UPI QR Code? Customers will not be able to scan or use this code for payment.')) {
      try {
        await api.delete(`/api/shop-upi-qrs/${id}`);
        showToast('UPI QR Code deleted successfully', 'info');
        await handleRefreshAll();
      } catch (err: any) {
        showToast(err.message || 'Error deleting UPI QR Code', 'error');
      }
    }
  };

  // Filter orders
  const filteredOrders = queueFilter === 'All'
    ? orders
    : orders.filter((o) => o.status === queueFilter);

  return (
    <div className="flex flex-col gap-6">
      {/* Store Status and Emergency Control Card */}
      <div className="bg-white dark:bg-gray-800 border border-slate-100 dark:border-slate-700/60 rounded-3xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className={`p-3.5 rounded-2xl shrink-0 ${isStoreOpen ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400' : 'bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 animate-pulse'}`}>
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              Store Status:
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${isStoreOpen ? 'bg-emerald-500 text-white' : 'bg-rose-600 text-white'}`}>
                {isStoreOpen ? 'Open for Orders' : 'Closed (Emergency Mode)'}
              </span>
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 max-w-2xl font-medium leading-relaxed">
              {isStoreOpen
                ? 'Your grocery store is currently OPEN. Customers can view products, add to cart, choose active UPI QR routes, and place orders.'
                : 'Your grocery store is CLOSED. All order placement is disabled. Customers will see your registered contact number on checkout to contact you for emergencies.'}
            </p>
            {user && (
              <div className="text-[11px] font-bold text-gray-400 dark:text-gray-500 mt-2">
                Your Registered Mobile Number: <span className="text-slate-700 dark:text-slate-300 underline">{user.mobile || 'N/A'}</span>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
            Toggle Status:
          </span>
          <button
            onClick={() => updateStoreStatus(!isStoreOpen)}
            className={`px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-md cursor-pointer ${
              isStoreOpen
                ? 'bg-rose-600 hover:bg-rose-750 text-white shadow-rose-600/10'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/10'
            }`}
          >
            {isStoreOpen ? 'Close Shop' : 'Open Shop'}
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Revenue Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 flex items-center gap-4 shadow-xs">
          <div className="bg-emerald-100 dark:bg-emerald-950/45 p-3 rounded-xl text-emerald-600 dark:text-emerald-400">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Today's Sales Revenue</span>
            <span className="text-xl font-bold text-gray-800 dark:text-gray-100">₹{stats.revenue.toLocaleString()}</span>
          </div>
        </div>

        {/* Pending Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 flex items-center gap-4 shadow-xs">
          <div className="bg-amber-100 dark:bg-amber-950/45 p-3 rounded-xl text-amber-600 dark:text-amber-400">
            <Clock className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Pending Packing Queue</span>
            <span className="text-xl font-bold text-gray-800 dark:text-gray-100">{stats.pendingOrdersCount} Queue</span>
          </div>
        </div>

        {/* Packed Orders */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 flex items-center gap-4 shadow-xs">
          <div className="bg-blue-100 dark:bg-blue-950/45 p-3 rounded-xl text-blue-600 dark:text-blue-400">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Ready for Pickup</span>
            <span className="text-xl font-bold text-gray-800 dark:text-gray-100">{stats.packedOrdersCount} Orders</span>
          </div>
        </div>

        {/* Low Stock alert warning */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 flex items-center gap-4 shadow-xs">
          <div className={`p-3 rounded-xl ${stats.lowStockCount > 0 ? 'bg-rose-100 text-rose-600 dark:bg-rose-950/45 dark:text-rose-400' : 'bg-gray-100 text-gray-400'}`}>
            <AlertOctagon className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Low Stock Alerts</span>
            <span className="text-xl font-bold text-gray-800 dark:text-gray-100">{stats.lowStockCount} Items</span>
          </div>
        </div>
      </div>

      {/* Dashboard Section layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-4 shadow-xs">
          <div className="flex items-center justify-between mb-4 border-b pb-2 border-gray-50 dark:border-gray-700">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Merchant Tools</h4>
            <button
              onClick={handleRefreshAll}
              className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500"
              aria-label="Refresh Dashboard"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
          <nav className="flex flex-col gap-1.5">
            <button
              onClick={() => setActiveTab('queue')}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-left transition-all ${
                activeTab === 'queue'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/35'
              }`}
            >
              <Clock className="w-4 h-4" /> Live Packing Queue
            </button>
            <button
              onClick={() => setActiveTab('inventory')}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-left transition-all ${
                activeTab === 'inventory'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/35'
              }`}
            >
              <Package className="w-4 h-4" /> Store Inventory
            </button>
            <button
              onClick={() => setActiveTab('categories')}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-left transition-all ${
                activeTab === 'categories'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/35'
              }`}
            >
              <Sparkles className="w-4 h-4" /> Store Categories
            </button>
            <button
              onClick={() => setActiveTab('support')}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-left transition-all ${
                activeTab === 'support'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/35'
              }`}
            >
              <HelpCircle className="w-4 h-4" /> Customer Support Tickets
            </button>
            <button
              onClick={() => setActiveTab('upi')}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-left transition-all ${
                activeTab === 'upi'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/35'
              }`}
            >
              <QrCode className="w-4 h-4" /> Shop UPI QR Codes
            </button>
          </nav>

          {/* Low Stock Quick Glance List */}
          {stats.lowStockAlerts.length > 0 && (
            <div className="mt-8 bg-rose-50/50 dark:bg-rose-950/15 border border-rose-100 dark:border-rose-900/30 rounded-xl p-3">
              <span className="text-[10px] font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider block mb-2">
                Low Stock Warnings
              </span>
              <div className="flex flex-col gap-1.5 max-h-[140px] overflow-y-auto pr-1">
                {stats.lowStockAlerts.map((prod: any) => (
                  <div key={prod.id} className="flex justify-between text-[11px] font-medium text-gray-700 dark:text-gray-300">
                    <span className="truncate max-w-[110px]">{prod.name}</span>
                    <span className="text-rose-600 font-bold">{prod.stock} left</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Tab Display Panel */}
        <div className="lg:col-span-3">
          {/* Tab 1: Packing Queue */}
          {activeTab === 'queue' && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-6 shadow-xs animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4 border-gray-100 dark:border-gray-700 mb-6">
                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                  Live Packing & Collection Queues
                </h3>
                {/* Filter queue categories */}
                <div className="flex gap-1.5 flex-wrap">
                  {['All', 'Pending', 'Accepted', 'Preparing', 'Packed', 'Ready for Pickup', 'Collected', 'Rejected'].map((status) => (
                    <button
                      key={status}
                      onClick={() => setQueueFilter(status as any)}
                      className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                        queueFilter === status
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-gray-500 hover:bg-gray-100'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <p className="text-xs text-center text-gray-400 py-12">No queues matching this status filter.</p>
              ) : (
                <div className="flex flex-col gap-4">
                  {filteredOrders.map((order) => {
                    const isRejected = order.status === 'Rejected';
                    const isCollected = order.status === 'Collected';

                    return (
                      <div
                        key={order.id}
                        className="border border-gray-100 dark:border-gray-700 rounded-2xl p-4 bg-gray-50/50 dark:bg-gray-900/30 flex flex-col gap-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="text-[10px] text-gray-400 font-bold uppercase">Order ID</span>
                            <h4 className="text-sm font-bold text-gray-800 dark:text-gray-100">#{order.id}</h4>
                          </div>
                          <div>
                            <span className="text-[10px] text-gray-400 font-bold uppercase block text-right">Payment Status</span>
                            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                              ₹{order.grandTotal} (Online UPI Verified)
                            </span>
                          </div>
                          <div className="flex gap-2">
                            {/* State transitions */}
                            {!isRejected && !isCollected && (
                              <>
                                <button
                                  onClick={() => handleProgressOrder(order.id, order.status)}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-xl shadow-xs transition-colors"
                                >
                                  {order.status === 'Pending' && 'Accept Order'}
                                  {order.status === 'Accepted' && 'Start Preparing'}
                                  {order.status === 'Preparing' && 'Mark Packed & Notify'}
                                  {order.status === 'Packed' && 'Move to Counter'}
                                  {order.status === 'Ready for Pickup' && 'Mark Collected'}
                                </button>
                                <button
                                  onClick={() => handleRejectOrder(order.id)}
                                  className="border border-rose-200 text-rose-500 hover:bg-rose-50 text-[10px] font-bold px-3 py-1.5 rounded-xl transition-colors"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            <span
                              className={`text-[10px] font-bold px-2 py-1 rounded-md ${
                                isRejected
                                  ? 'bg-rose-100 text-rose-800'
                                  : isCollected
                                  ? 'bg-gray-100 text-gray-800'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {order.status}
                            </span>
                          </div>
                        </div>

                        {order.notes && (
                          <div className="text-[11px] bg-amber-50/50 dark:bg-amber-950/15 border border-amber-100 dark:border-amber-900/30 p-2.5 rounded-xl text-amber-800 dark:text-amber-300">
                            <strong>Note:</strong> "{order.notes}"
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Store Inventory Manager */}
          {activeTab === 'inventory' && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-6 shadow-xs animate-fade-in">
              <div className="flex items-center justify-between border-b pb-4 border-gray-100 dark:border-gray-700 mb-6">
                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                  Manage Product Catalog
                </h3>
                <button
                  onClick={() => setShowAddProduct(!showAddProduct)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all shadow-md shadow-emerald-600/10"
                >
                  <Plus className="w-4 h-4" /> Add Product
                </button>
              </div>

              {/* Add Product Form */}
              {showAddProduct && (
                <form onSubmit={handleAddProduct} className="bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-4 rounded-2xl flex flex-col gap-3 mb-6 animate-fade-in">
                  <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                    New Product details
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Product Name"
                      value={pName}
                      onChange={(e) => setPName(e.target.value)}
                      className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2 rounded-xl focus:outline-hidden focus:border-emerald-500 dark:text-gray-100"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Brand Name"
                      value={pBrand}
                      onChange={(e) => setPBrand(e.target.value)}
                      className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2 rounded-xl focus:outline-hidden focus:border-emerald-500 dark:text-gray-100"
                      required
                    />
                    <select
                      value={pCatId}
                      onChange={(e) => setPCatId(e.target.value)}
                      className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2 rounded-xl focus:outline-hidden focus:border-emerald-500 dark:text-gray-100"
                      required
                    >
                      <option value="">Select Category</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      placeholder="Price (INR)"
                      value={pPrice}
                      onChange={(e) => setPPrice(e.target.value)}
                      className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2 rounded-xl focus:outline-hidden focus:border-emerald-500 dark:text-gray-100"
                      required
                    />
                    <input
                      type="number"
                      placeholder="Discount %"
                      value={pDiscount}
                      onChange={(e) => setPDiscount(e.target.value)}
                      className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2 rounded-xl focus:outline-hidden focus:border-emerald-500 dark:text-gray-100"
                    />
                    <input
                      type="number"
                      placeholder="Stock Quantity"
                      value={pStock}
                      onChange={(e) => setPStock(e.target.value)}
                      className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2 rounded-xl focus:outline-hidden focus:border-emerald-500 dark:text-gray-100"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Unit (e.g. 1 kg / 500g / 1L)"
                      value={pUnit}
                      onChange={(e) => setPUnit(e.target.value)}
                      className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2 rounded-xl focus:outline-hidden focus:border-emerald-500 dark:text-gray-100"
                    />
                    <div className="md:col-span-3 flex flex-col gap-2">
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Product Image</label>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                        
                        {/* Drag and Drop Zone */}
                        <div
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                          onClick={() => document.getElementById('product-image-file-input')?.click()}
                          className={`md:col-span-2 flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-4 cursor-pointer transition-all ${
                            isDragging
                              ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/10'
                              : 'border-slate-200 dark:border-slate-750 hover:border-emerald-500 bg-white dark:bg-slate-800'
                          }`}
                        >
                          <input
                            type="file"
                            id="product-image-file-input"
                            accept="image/*"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                handleFileChange(e.target.files[0]);
                              }
                            }}
                            className="hidden"
                          />
                          <Upload className="w-8 h-8 text-slate-400 mb-2" />
                          <p className="text-[11px] text-center text-slate-600 dark:text-slate-300">
                            <span className="text-emerald-600 font-bold hover:underline">Click to upload</span> or drag and drop
                          </p>
                          <p className="text-[10px] text-slate-400 text-center mt-1">PNG, JPG, WEBP up to 5MB</p>
                        </div>

                        {/* Image Preview Container */}
                        <div className="flex flex-col justify-between border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-800 p-3 rounded-2xl">
                          {imagePreview ? (
                            <div className="relative flex-grow flex items-center justify-center bg-slate-50 dark:bg-slate-900 rounded-xl overflow-hidden min-h-[100px]">
                              <img
                                src={imagePreview}
                                alt="Preview"
                                className="max-h-[110px] object-contain rounded-lg"
                              />
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPImage('');
                                  setImagePreview(null);
                                }}
                                className="absolute top-1.5 right-1.5 bg-rose-500 text-white p-1 rounded-full hover:bg-rose-600 shadow-sm transition-colors"
                                title="Remove image"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex-grow flex flex-col items-center justify-center text-slate-400 text-[11px] min-h-[100px] bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800/60">
                              <ImageIcon className="w-8 h-8 text-slate-300 mb-1" />
                              <span>No image selected</span>
                            </div>
                          )}
                        </div>

                      </div>

                      {/* Manual URL entry block */}
                      <div className="mt-1">
                        <p className="text-[10px] text-slate-400 mb-1">Or paste a custom image web link instead:</p>
                        <input
                          type="text"
                          placeholder="https://example.com/image.jpg"
                          value={pImage && !pImage.startsWith('data:') ? pImage : ''}
                          onChange={(e) => {
                            setPImage(e.target.value);
                            setImagePreview(e.target.value);
                          }}
                          className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2 rounded-xl focus:outline-hidden focus:border-emerald-500 dark:text-gray-100"
                        />
                      </div>
                    </div>
                    <input
                      type="text"
                      placeholder="Description"
                      value={pDesc}
                      onChange={(e) => setPDesc(e.target.value)}
                      className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2 rounded-xl focus:outline-hidden focus:border-emerald-500 dark:text-gray-100 md:col-span-3"
                    />
                  </div>
                  <div className="flex gap-2 justify-end mt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddProduct(false);
                        setImagePreview(null);
                      }}
                      className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-gray-500"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-1.5 rounded-xl"
                    >
                      Create Product
                    </button>
                  </div>
                </form>
              )}

              {/* Products Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left text-gray-700 dark:text-gray-300">
                  <thead className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
                    <tr className="font-bold text-gray-500">
                      <th className="p-3">Product</th>
                      <th className="p-3">Category</th>
                      <th className="p-3 text-right">Price (Base)</th>
                      <th className="p-3 text-center">Discount</th>
                      <th className="p-3 text-center">Stock</th>
                      <th className="p-3 text-center">Available</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((prod) => {
                      const catName = categories.find((c) => c.id === prod.categoryId)?.name || 'Generic';
                      const isEditing = editingProductId === prod.id;

                      return (
                        <tr key={prod.id} className="border-b border-gray-100 dark:border-gray-800/60 hover:bg-gray-50/50 dark:hover:bg-gray-900/10">
                          <td className="p-3 flex items-center gap-2">
                            <img
                              src={prod.image}
                              alt={prod.name}
                              referrerPolicy="no-referrer"
                              className="w-8 h-8 object-contain bg-white rounded-md p-0.5 border"
                            />
                            <div>
                              <div className="font-bold text-gray-800 dark:text-gray-200">{prod.name}</div>
                              <div className="text-[10px] text-gray-400 font-medium">{prod.brand} ({prod.unit})</div>
                            </div>
                          </td>
                          <td className="p-3 font-semibold">{catName}</td>
                          <td className="p-3 text-right font-bold">
                            {isEditing ? (
                              <input
                                type="number"
                                value={editPrice}
                                onChange={(e) => setEditPrice(e.target.value)}
                                className="w-16 bg-white border border-gray-200 text-right px-1 py-0.5 rounded-md text-[11px]"
                              />
                            ) : (
                              `₹${prod.price}`
                            )}
                          </td>
                          <td className="p-3 text-center font-bold text-emerald-600">{prod.discount}%</td>
                          <td className="p-3 text-center">
                            {isEditing ? (
                              <input
                                type="number"
                                value={editStock}
                                onChange={(e) => setEditStock(e.target.value)}
                                className="w-16 bg-white border border-gray-200 text-center px-1 py-0.5 rounded-md text-[11px]"
                              />
                            ) : (
                              <span className={`font-bold ${prod.stock < 10 ? 'text-rose-600' : ''}`}>
                                {prod.stock}
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-center">
                            <input
                              type="checkbox"
                              checked={prod.isAvailable}
                              onChange={() => handleToggleAvailability(prod.id, prod.isAvailable)}
                              className="h-4 w-4 text-emerald-600 rounded-md focus:ring-emerald-500"
                            />
                          </td>
                          <td className="p-3 text-right">
                            {isEditing ? (
                              <div className="flex gap-1 justify-end">
                                <button
                                  onClick={() => handleSaveInlineEdit(prod.id)}
                                  className="bg-emerald-600 text-white p-1 rounded-md hover:bg-emerald-700"
                                  aria-label="Save changes"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => setEditingProductId(null)}
                                  className="border p-1 rounded-md text-gray-400 hover:text-gray-600"
                                  aria-label="Cancel changes"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <div className="flex gap-2 justify-end">
                                <button
                                  onClick={() => {
                                    setEditingProductId(prod.id);
                                    setEditStock(prod.stock.toString());
                                    setEditPrice(prod.price.toString());
                                  }}
                                  className="text-gray-500 hover:text-emerald-600"
                                  aria-label="Edit product parameters"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteProduct(prod.id)}
                                  className="text-gray-400 hover:text-rose-500"
                                  aria-label="Delete product"
                                >
                                  <Trash className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab 3: Store Categories Manager */}
          {activeTab === 'categories' && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-6 shadow-xs animate-fade-in">
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 border-b pb-4 border-gray-100 dark:border-gray-700 mb-6">
                Manage Categories Catalog
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* Add or Edit Category Form */}
                <div>
                  {editingCategoryId ? (
                    <form onSubmit={handleEditCategory} className="bg-amber-50/40 dark:bg-amber-950/5 border border-amber-200/60 dark:border-amber-900/30 p-5 rounded-2xl flex flex-col gap-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-black text-amber-800 dark:text-amber-400 uppercase tracking-wide">
                          Edit Category
                        </h4>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCategoryId(null);
                            setEditCatName('');
                            setEditCatImage('');
                            setEditCatImagePreview(null);
                          }}
                          className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 font-bold"
                        >
                          Cancel Edit
                        </button>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 mb-1">CATEGORY NAME</label>
                        <input
                          type="text"
                          value={editCatName}
                          onChange={(e) => setEditCatName(e.target.value)}
                          className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2.5 rounded-xl focus:outline-hidden focus:border-amber-500 text-gray-800 dark:text-gray-100"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 mb-1">ICON IDENTIFIER</label>
                        <select
                          value={editCatIcon}
                          onChange={(e) => setEditCatIcon(e.target.value)}
                          className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2.5 rounded-xl focus:outline-hidden focus:border-amber-500 text-gray-800 dark:text-gray-100"
                        >
                          <option value="Apple">Apple (Fruits)</option>
                          <option value="Carrot">Carrot (Veg)</option>
                          <option value="Milk">Milk (Dairy)</option>
                          <option value="Rice">Rice (Grains)</option>
                          <option value="Coffee">Coffee (Beverages)</option>
                          <option value="Sparkles">Sparkles (Cleaning)</option>
                          <option value="Smile">Smile (Personal Care)</option>
                          <option value="Candy">Candy (Sweets)</option>
                          <option value="Box">Box (Generic)</option>
                        </select>
                      </div>

                      {/* Drag and Drop Zone for Category Image */}
                      <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">Category Image</label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch">
                          
                          {/* Drag area */}
                          <div
                            onDragOver={(e) => { e.preventDefault(); setIsDraggingEditCat(true); }}
                            onDragLeave={(e) => { e.preventDefault(); setIsDraggingEditCat(false); }}
                            onDrop={(e) => {
                              e.preventDefault();
                              setIsDraggingEditCat(false);
                              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                                handleEditCatFileChange(e.dataTransfer.files[0]);
                              }
                            }}
                            onClick={() => document.getElementById('edit-cat-image-file-input')?.click()}
                            className={`sm:col-span-2 flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-3 cursor-pointer transition-all ${
                              isDraggingEditCat
                                ? 'border-amber-500 bg-amber-50/50'
                                : 'border-gray-200 dark:border-gray-700 hover:border-amber-500 bg-white dark:bg-gray-800'
                            }`}
                          >
                            <input
                              type="file"
                              id="edit-cat-image-file-input"
                              accept="image/*"
                              onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                  handleEditCatFileChange(e.target.files[0]);
                                }
                              }}
                              className="hidden"
                            />
                            <Upload className="w-5 h-5 text-gray-400 mb-1" />
                            <p className="text-[10px] text-center text-gray-600 dark:text-gray-300">
                              <span className="text-amber-600 font-bold hover:underline">Click to upload</span> or drag
                            </p>
                          </div>

                          {/* Preview or Fallback Icon */}
                          <div className="flex flex-col items-center justify-center border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-2 rounded-xl min-h-[70px]">
                            {editCatImagePreview ? (
                              <div className="relative w-full h-full flex items-center justify-center">
                                <img
                                  src={editCatImagePreview}
                                  alt="Category Preview"
                                  className="max-h-[55px] object-contain rounded-md"
                                />
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEditCatImage('');
                                    setEditCatImagePreview(null);
                                  }}
                                  className="absolute -top-1 -right-1 bg-rose-500 text-white p-0.5 rounded-full hover:bg-rose-600 shadow-sm"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <div className="text-gray-400 text-[10px] text-center flex flex-col items-center justify-center">
                                <ImageIcon className="w-5 h-5 text-gray-300 mb-1" />
                                <span>Default fallback</span>
                              </div>
                            )}
                          </div>

                        </div>

                        {/* Manual URL link */}
                        <input
                          type="text"
                          placeholder="Or paste custom image web link..."
                          value={editCatImage && !editCatImage.startsWith('data:') ? editCatImage : ''}
                          onChange={(e) => {
                            setEditCatImage(e.target.value);
                            setEditCatImagePreview(e.target.value);
                          }}
                          className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2 rounded-xl focus:outline-hidden focus:border-amber-500 text-gray-800 dark:text-gray-100"
                        />
                      </div>

                      <button
                        type="submit"
                        className="mt-2 bg-amber-600 hover:bg-amber-700 text-white py-2.5 rounded-xl text-xs font-bold transition-colors shadow-xs"
                      >
                        Save Category Changes
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleAddCategory} className="bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-5 rounded-2xl flex flex-col gap-4">
                      <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                        Create New Category
                      </h4>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 mb-1">NAME</label>
                        <input
                          type="text"
                          placeholder="e.g. Baby Care"
                          value={newCatName}
                          onChange={(e) => setNewCatName(e.target.value)}
                          className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2.5 rounded-xl focus:outline-hidden focus:border-emerald-500 text-gray-800 dark:text-gray-100"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 mb-1">ICON IDENTIFIER</label>
                        <select
                          value={newCatIcon}
                          onChange={(e) => setNewCatIcon(e.target.value)}
                          className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2.5 rounded-xl focus:outline-hidden focus:border-emerald-500 text-gray-800 dark:text-gray-100"
                        >
                          <option value="Apple">Apple (Fruits)</option>
                          <option value="Carrot">Carrot (Veg)</option>
                          <option value="Milk">Milk (Dairy)</option>
                          <option value="Rice">Rice (Grains)</option>
                          <option value="Coffee">Coffee (Beverages)</option>
                          <option value="Sparkles">Sparkles (Cleaning)</option>
                          <option value="Smile">Smile (Personal Care)</option>
                          <option value="Candy">Candy (Sweets)</option>
                          <option value="Box">Box (Generic)</option>
                        </select>
                      </div>

                      {/* Drag and Drop Zone for Category Image */}
                      <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">Category Image (Optional)</label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch">
                          
                          {/* Drag area */}
                          <div
                            onDragOver={(e) => { e.preventDefault(); setIsDraggingCat(true); }}
                            onDragLeave={(e) => { e.preventDefault(); setIsDraggingCat(false); }}
                            onDrop={(e) => {
                              e.preventDefault();
                              setIsDraggingCat(false);
                              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                                handleCatFileChange(e.dataTransfer.files[0]);
                              }
                            }}
                            onClick={() => document.getElementById('cat-image-file-input')?.click()}
                            className={`sm:col-span-2 flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-3 cursor-pointer transition-all ${
                              isDraggingCat
                                ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/10'
                                : 'border-gray-200 dark:border-gray-700 hover:border-emerald-500 bg-white dark:bg-gray-800'
                            }`}
                          >
                            <input
                              type="file"
                              id="cat-image-file-input"
                              accept="image/*"
                              onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                  handleCatFileChange(e.target.files[0]);
                                }
                              }}
                              className="hidden"
                            />
                            <Upload className="w-5 h-5 text-gray-400 mb-1" />
                            <p className="text-[10px] text-center text-gray-600 dark:text-gray-300">
                              <span className="text-emerald-600 font-bold hover:underline">Click to upload</span> or drag
                            </p>
                          </div>

                          {/* Preview or Fallback Icon */}
                          <div className="flex flex-col items-center justify-center border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-2 rounded-xl min-h-[70px]">
                            {newCatImagePreview ? (
                              <div className="relative w-full h-full flex items-center justify-center">
                                <img
                                  src={newCatImagePreview}
                                  alt="Category Preview"
                                  className="max-h-[55px] object-contain rounded-md"
                                />
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setNewCatImage('');
                                    setNewCatImagePreview(null);
                                  }}
                                  className="absolute -top-1 -right-1 bg-rose-500 text-white p-0.5 rounded-full hover:bg-rose-600 shadow-sm"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <div className="text-gray-400 text-[10px] text-center flex flex-col items-center justify-center">
                                <ImageIcon className="w-5 h-5 text-gray-300 mb-1" />
                                <span>Default fallback</span>
                              </div>
                            )}
                          </div>

                        </div>

                        {/* Manual URL link */}
                        <input
                          type="text"
                          placeholder="Or paste image web link..."
                          value={newCatImage && !newCatImage.startsWith('data:') ? newCatImage : ''}
                          onChange={(e) => {
                            setNewCatImage(e.target.value);
                            setNewCatImagePreview(e.target.value);
                          }}
                          className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2 rounded-xl focus:outline-hidden focus:border-emerald-500 text-gray-800 dark:text-gray-100"
                        />
                      </div>

                      <button
                        type="submit"
                        className="mt-2 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-xl text-xs font-bold transition-colors"
                      >
                        Add Category
                      </button>
                    </form>
                  )}
                </div>

                {/* Categories list */}
                <div>
                  <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-3">
                    Store Categories ({categories.length})
                  </h4>
                  <div className="flex flex-col gap-2.5 max-h-[460px] overflow-y-auto pr-1">
                    {categories.map((cat) => {
                      const catImg = cat.image || getCategoryImgHelper(cat.id, cat.name);
                      return (
                        <div
                          key={cat.id}
                          className="p-3 border border-gray-100 dark:border-gray-800 rounded-xl bg-gray-50/50 dark:bg-gray-900/40 text-xs font-bold text-gray-800 dark:text-gray-200 flex items-center justify-between"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex items-center justify-center">
                              <img
                                src={catImg}
                                alt={cat.name}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            <div>
                              <span className="block font-bold text-gray-800 dark:text-gray-100">{cat.name}</span>
                              <span className="text-[9px] text-gray-400 font-mono">ID: {cat.id} • Icon: {cat.icon}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setEditingCategoryId(cat.id);
                                setEditCatName(cat.name);
                                setEditCatIcon(cat.icon);
                                setEditCatImage(cat.image || '');
                                setEditCatImagePreview(cat.image || null);
                              }}
                              className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:bg-amber-500 hover:text-white dark:hover:bg-amber-600 transition-colors cursor-pointer"
                              title="Edit Category"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteCategory(cat.id)}
                              className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:bg-rose-500 hover:text-white dark:hover:bg-rose-600 transition-colors cursor-pointer"
                              title="Delete Category"
                            >
                              <Trash className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* Tab 4: Direct Support replies */}
          {activeTab === 'support' && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-6 shadow-xs animate-fade-in">
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 border-b pb-4 border-gray-100 dark:border-gray-700 mb-6">
                Address Customer Support Tickets ({tickets.length})
              </h3>

              {tickets.length === 0 ? (
                <p className="text-xs text-center text-gray-400 py-12">No pending customer tickets filed.</p>
              ) : (
                <div className="flex flex-col gap-4">
                  {tickets.map((t) => (
                    <div
                      key={t.id}
                      className="border border-gray-100 dark:border-gray-700 rounded-2xl p-4 bg-gray-50/50 dark:bg-gray-900/30 flex flex-col gap-3"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-gray-400 uppercase font-bold">Subject</span>
                          <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200">{t.subject}</h4>
                        </div>
                        <span
                          className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            t.status === 'Resolved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {t.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                        <strong>User Message:</strong> "{t.message}"
                      </p>

                      {t.reply ? (
                        <div className="bg-emerald-50 dark:bg-emerald-950/25 border border-emerald-100 dark:border-emerald-900/40 p-3 rounded-xl text-xs text-emerald-800 dark:text-emerald-300">
                          <strong>My Response:</strong> "{t.reply}"
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Type formal reply here..."
                            value={ticketReplies[t.id] || ''}
                            onChange={(e) =>
                              setTicketReplies((prev) => ({ ...prev, [t.id]: e.target.value }))
                            }
                            className="flex-grow bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2 rounded-xl focus:outline-hidden"
                          />
                          <button
                            onClick={() => handleReplyTicket(t.id)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold px-3 py-2 rounded-xl"
                          >
                            Send Resolve
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 5: Shopkeeper UPI QR Codes */}
          {activeTab === 'upi' && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-6 shadow-xs animate-fade-in flex flex-col gap-6">
              <div className="border-b pb-4 border-gray-100 dark:border-gray-700">
                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                  UPI QR Codes & Payment Routing
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Upload backup UPI QR codes to prevent downtime during server issues. Customers can scan your preferred active QR code directly at checkout.
                </p>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                {/* Form to Add or Edit UPI QRs */}
                <div className="xl:col-span-5 flex flex-col gap-4">
                  {editingUpiId ? (
                    // Edit Form
                    <form onSubmit={handleEditUpiQr} className="bg-amber-50/40 dark:bg-amber-950/5 border border-amber-200/60 dark:border-amber-900/30 p-5 rounded-2xl flex flex-col gap-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-black text-amber-800 dark:text-amber-400 uppercase tracking-wide">
                          Edit UPI QR Code
                        </h4>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingUpiId(null);
                            setEditUpiName('');
                            setEditUpiIdVal('');
                            setEditUpiImage('');
                            setEditUpiImagePreview(null);
                          }}
                          className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 font-bold"
                        >
                          Cancel Edit
                        </button>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-gray-400 uppercase">QR Name / Nickname</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g., Primary HDFC, Backup GPay"
                          value={editUpiName}
                          onChange={(e) => setEditUpiName(e.target.value)}
                          className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2.5 rounded-xl focus:outline-hidden"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-gray-400 uppercase">UPI ID / VPA</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g., storename@okhdfcbank"
                          value={editUpiIdVal}
                          onChange={(e) => setEditUpiIdVal(e.target.value)}
                          className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2.5 rounded-xl focus:outline-hidden"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">
                          Static QR Image (Optional)
                        </label>
                        
                        <div
                          onDragOver={(e) => {
                            e.preventDefault();
                            setIsDraggingEditUpi(true);
                          }}
                          onDragLeave={() => setIsDraggingEditUpi(false)}
                          onDrop={(e) => {
                            e.preventDefault();
                            setIsDraggingEditUpi(false);
                            if (e.dataTransfer.files?.[0]) {
                              handleEditUpiFileChange(e.dataTransfer.files[0]);
                            }
                          }}
                          className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-1.5 ${
                            isDraggingEditUpi
                              ? 'border-amber-500 bg-amber-500/10'
                              : 'border-gray-200 dark:border-gray-700 hover:border-amber-400 dark:hover:border-amber-600'
                          }`}
                          onClick={() => {
                            const input = document.createElement('input');
                            input.type = 'file';
                            input.accept = 'image/*';
                            input.onchange = (e) => {
                              const file = (e.target as HTMLInputElement).files?.[0];
                              if (file) handleEditUpiFileChange(file);
                            };
                            input.click();
                          }}
                        >
                          {editUpiImagePreview ? (
                            <div className="relative group">
                              <img
                                src={editUpiImagePreview}
                                alt="QR Preview"
                                className="w-24 h-24 object-contain rounded-lg border bg-white p-1"
                              />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                                <span className="text-[9px] text-white font-bold uppercase">Change</span>
                              </div>
                            </div>
                          ) : (
                            <>
                              <Upload className="w-5 h-5 text-amber-500" />
                              <span className="text-[11px] font-bold text-gray-600 dark:text-gray-300">
                                Drag QR scan copy or Click to upload
                              </span>
                              <span className="text-[9px] text-gray-400">JPG, PNG up to 5MB</span>
                            </>
                          )}
                        </div>

                        {editUpiImagePreview && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditUpiImage('');
                              setEditUpiImagePreview(null);
                            }}
                            className="text-[10px] text-rose-500 font-bold self-start hover:underline mt-1"
                          >
                            Remove static QR image
                          </button>
                        )}
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold py-2.5 rounded-xl transition-all shadow-md cursor-pointer mt-2"
                      >
                        Save Changes
                      </button>
                    </form>
                  ) : (
                    // Add Form
                    <form onSubmit={handleAddUpiQr} className="bg-gray-50/50 dark:bg-gray-900/20 border border-gray-100 dark:border-gray-700 p-5 rounded-2xl flex flex-col gap-4">
                      <h4 className="text-xs font-black text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                        Add New UPI QR Code
                      </h4>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-gray-400 uppercase">QR Nickname / Account Name</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g., Shop Main GPay, HDFC Merchant"
                          value={newUpiName}
                          onChange={(e) => setNewUpiName(e.target.value)}
                          className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2.5 rounded-xl focus:outline-hidden"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-gray-400 uppercase">UPI ID / VPA</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g., mana.superstore@okhdfc"
                          value={newUpiId}
                          onChange={(e) => setNewUpiId(e.target.value)}
                          className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2.5 rounded-xl focus:outline-hidden"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">
                          Static QR Code Image (Optional)
                        </label>
                        
                        <div
                          onDragOver={(e) => {
                            e.preventDefault();
                            setIsDraggingUpi(true);
                          }}
                          onDragLeave={() => setIsDraggingUpi(false)}
                          onDrop={(e) => {
                            e.preventDefault();
                            setIsDraggingUpi(false);
                            if (e.dataTransfer.files?.[0]) {
                              handleUpiFileChange(e.dataTransfer.files[0]);
                            }
                          }}
                          className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-1.5 ${
                            isDraggingUpi
                              ? 'border-emerald-500 bg-emerald-500/10'
                              : 'border-gray-200 dark:border-gray-700 hover:border-emerald-500/50'
                          }`}
                          onClick={() => {
                            const input = document.createElement('input');
                            input.type = 'file';
                            input.accept = 'image/*';
                            input.onchange = (e) => {
                              const file = (e.target as HTMLInputElement).files?.[0];
                              if (file) handleUpiFileChange(file);
                            };
                            input.click();
                          }}
                        >
                          {newUpiImagePreview ? (
                            <div className="relative group">
                              <img
                                src={newUpiImagePreview}
                                alt="QR Preview"
                                className="w-24 h-24 object-contain rounded-lg border bg-white p-1"
                              />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                                <span className="text-[9px] text-white font-bold uppercase">Change</span>
                              </div>
                            </div>
                          ) : (
                            <>
                              <Upload className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                              <span className="text-[11px] font-bold text-gray-600 dark:text-gray-300">
                                Drag QR scan copy or Click to upload
                              </span>
                              <span className="text-[9px] text-gray-400">JPG, PNG up to 5MB</span>
                            </>
                          )}
                        </div>

                        {newUpiImagePreview && (
                          <button
                            type="button"
                            onClick={() => {
                              setNewUpiImage('');
                              setNewUpiImagePreview(null);
                            }}
                            className="text-[10px] text-rose-500 font-bold self-start hover:underline mt-1"
                          >
                            Remove uploaded copy
                          </button>
                        )}
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-xl transition-all shadow-md cursor-pointer mt-2"
                      >
                        Add VPA Account
                      </button>
                    </form>
                  )}
                </div>

                {/* List of UPI accounts / QR Codes */}
                <div className="xl:col-span-7 flex flex-col gap-4">
                  <h4 className="text-xs font-black text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                    Registered QR codes & UPI Gateways ({shopUpiQrs.length})
                  </h4>

                  {shopUpiQrs.length === 0 ? (
                    <div className="border border-gray-100 dark:border-gray-700 rounded-2xl p-8 text-center text-gray-400">
                      <QrCode className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                      <p className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1">
                        No custom UPI accounts configured
                      </p>
                      <p className="text-[11px] max-w-sm mx-auto">
                        Your store currently uses the default dynamic UPI payment gateway. Set up your custom UPI ID or upload physical scan copies above to route payments.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {shopUpiQrs.map((qr) => {
                        return (
                          <div
                            key={qr.id}
                            className={`border rounded-2xl p-4 flex flex-col gap-4 bg-white dark:bg-gray-800/40 relative transition-all ${
                              qr.isActive
                                ? 'border-emerald-500/50 shadow-xs dark:border-emerald-500/30'
                                : 'border-gray-100 dark:border-gray-700/60 opacity-75'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-grow min-w-0">
                                <h5 className="text-xs font-black text-gray-800 dark:text-gray-100 truncate">
                                  {qr.name}
                                </h5>
                                <p className="text-[11px] font-mono text-gray-500 dark:text-gray-400 truncate mt-0.5">
                                  {qr.upiId}
                                </p>
                              </div>

                              <button
                                onClick={() => handleToggleUpiQrActive(qr.id)}
                                className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                                  qr.isActive
                                    ? 'border-emerald-100 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20 hover:bg-emerald-100'
                                    : 'border-gray-200 dark:border-gray-700 text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400'
                                }`}
                                title={qr.isActive ? 'Deactivate UPI QR' : 'Activate UPI QR'}
                              >
                                <Power className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-50 dark:border-gray-700/60 gap-4">
                              <div className="flex items-center gap-1.5">
                                {qr.qrImage ? (
                                  <div className="w-6 h-6 rounded-md overflow-hidden border bg-gray-50 flex items-center justify-center">
                                    <img src={qr.qrImage} alt="QR Copy" className="w-full h-full object-contain" />
                                  </div>
                                ) : (
                                  <div className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase flex items-center gap-1">
                                    <Sparkles className="w-2.5 h-2.5 text-emerald-500" />
                                    Dynamic QR
                                  </div>
                                )}
                                <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full ${
                                  qr.isActive 
                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400' 
                                    : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
                                }`}>
                                  {qr.isActive ? 'Active' : 'Paused'}
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => {
                                    setEditingUpiId(qr.id);
                                    setEditUpiName(qr.name);
                                    setEditUpiIdVal(qr.upiId);
                                    setEditUpiImage(qr.qrImage || '');
                                    setEditUpiImagePreview(qr.qrImage || null);
                                  }}
                                  className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                                  title="Edit VPA"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteUpiQr(qr.id)}
                                  className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:bg-rose-500 hover:text-white dark:hover:bg-rose-600 transition-colors cursor-pointer"
                                  title="Delete Account"
                                >
                                  <Trash className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
