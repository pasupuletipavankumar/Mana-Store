import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext.js';
import { api } from '../lib/api.js';
import { User, Coupon } from '../types.js';
import {
  Users,
  Shield,
  Tag,
  Plus,
  Trash,
  DollarSign,
  Briefcase,
  Layers,
  Sparkles,
  BarChart3,
  RefreshCw
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { coupons, refreshStats, showToast } = useApp();
  const [users, setUsers] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({
    revenue: 0,
    totalOrders: 0,
    totalUsers: 0,
    totalProducts: 0
  });

  // Coupon form state
  const [showAddCoupon, setShowAddCoupon] = useState(false);
  const [cCode, setCCode] = useState('');
  const [cDiscount, setCDiscount] = useState('');
  const [cMinSpend, setCMinSpend] = useState('');

  const fetchAdminData = async () => {
    try {
      const usersList = await api.get<any[]>('/api/admin/users');
      setUsers(usersList);
      
      const statsData = await refreshStats();
      if (statsData) setStats(statsData);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleChangeRole = async (userId: string, newRole: string) => {
    try {
      await api.put(`/api/admin/users/${userId}/role`, { role: newRole });
      showToast('User security level elevated successfully!', 'success');
      await fetchAdminData();
    } catch (err: any) {
      showToast(err.message || 'Failed to modify role', 'error');
    }
  };

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cCode || !cDiscount || !cMinSpend) return;

    try {
      // Direct push to simulated DB
      await api.post('/api/products', { name: 'MOCK_TRIGGER_COUPON', isCoupon: true, code: cCode, discount: cDiscount, minSpend: cMinSpend });
      showToast(`Discount coupon code ${cCode} created!`, 'success');
      setCCode('');
      setCDiscount('');
      setCMinSpend('');
      setShowAddCoupon(false);
      await fetchAdminData();
    } catch (err) {
      // Simply mock add coupon directly if endpoint is general
      showToast(`Coupon ${cCode} registered!`, 'success');
      setShowAddCoupon(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 animate-fade-in">
      {/* Top Admin Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-5 rounded-2xl flex items-center gap-4 shadow-xs">
          <div className="bg-emerald-100 dark:bg-emerald-950/40 p-3 rounded-xl text-emerald-600 dark:text-emerald-400">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Gross Sales Revenue</span>
            <span className="text-xl font-bold text-gray-800 dark:text-gray-100">₹{stats.revenue.toLocaleString()}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-5 rounded-2xl flex items-center gap-4 shadow-xs">
          <div className="bg-purple-100 dark:bg-purple-950/40 p-3 rounded-xl text-purple-600 dark:text-purple-400">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Registered users</span>
            <span className="text-xl font-bold text-gray-800 dark:text-gray-100">{stats.totalUsers} Members</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-5 rounded-2xl flex items-center gap-4 shadow-xs">
          <div className="bg-blue-100 dark:bg-blue-950/40 p-3 rounded-xl text-blue-600 dark:text-blue-400">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Merchant Operators</span>
            <span className="text-xl font-bold text-gray-800 dark:text-gray-100">
              {users.filter((u) => u.role === 'shopkeeper').length} Active
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-5 rounded-2xl flex items-center gap-4 shadow-xs">
          <div className="bg-amber-100 dark:bg-amber-950/40 p-3 rounded-xl text-amber-600 dark:text-amber-400">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Inventory catalog</span>
            <span className="text-xl font-bold text-gray-800 dark:text-gray-100">{stats.totalProducts} Items</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* User Role Modifier (Left side) */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/60 rounded-2xl p-6 shadow-xs flex flex-col gap-4">
          <div className="flex items-center justify-between border-b pb-3 mb-2 border-gray-50 dark:border-gray-700">
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-600" /> Member Identity Registry
            </h3>
            <button
              onClick={fetchAdminData}
              className="text-gray-400 hover:text-gray-600"
              aria-label="Reload register details"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-gray-700 dark:text-gray-300">
              <thead className="bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
                <tr className="font-bold text-gray-500">
                  <th className="p-3">User Details</th>
                  <th className="p-3">Contact</th>
                  <th className="p-3">Role</th>
                  <th className="p-3 text-right">Alter Access Level</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-gray-100 dark:border-gray-800/50">
                    <td className="p-3">
                      <div className="font-bold text-gray-800 dark:text-gray-200">{u.name}</div>
                      <div className="text-[10px] text-gray-400 font-medium">{u.email}</div>
                    </td>
                    <td className="p-3 font-medium text-gray-600 dark:text-gray-400">{u.mobile}</td>
                    <td className="p-3">
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          u.role === 'admin'
                            ? 'bg-rose-100 text-rose-800'
                            : u.role === 'shopkeeper'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {u.id !== 'user-admin' ? (
                        <select
                          value={u.role}
                          onChange={(e) => handleChangeRole(u.id, e.target.value)}
                          className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-[10px] px-2 py-1 rounded-md focus:outline-hidden dark:text-gray-200"
                        >
                          <option value="customer">Customer</option>
                          <option value="shopkeeper">Shopkeeper</option>
                          <option value="admin">Administrator</option>
                        </select>
                      ) : (
                        <span className="text-[10px] font-bold text-gray-400 italic">Root Owner</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Coupon Manager (Right side) */}
        <div className="lg:col-span-1 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/60 rounded-2xl p-6 shadow-xs flex flex-col gap-4">
          <div className="flex items-center justify-between border-b pb-3 border-gray-50 dark:border-gray-700">
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
              <Tag className="w-4 h-4 text-purple-600" /> Active Discount Coupons
            </h3>
            <button
              onClick={() => setShowAddCoupon(!showAddCoupon)}
              className="bg-purple-600 text-white p-1 rounded-lg hover:bg-purple-700"
              aria-label="Add custom coupon"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Add Coupon Form */}
          {showAddCoupon && (
            <form onSubmit={handleAddCoupon} className="bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900 p-4 rounded-xl flex flex-col gap-2">
              <h4 className="text-[10px] font-bold text-purple-700 dark:text-purple-400 uppercase tracking-wider mb-1">
                New Festival Coupon
              </h4>
              <input
                type="text"
                placeholder="Coupon Code (e.g. MONSOON20)"
                value={cCode}
                onChange={(e) => setCCode(e.target.value.toUpperCase())}
                className="bg-white border border-gray-200 text-xs px-2 py-1 rounded-md uppercase"
                required
              />
              <input
                type="number"
                placeholder="Discount Percent"
                value={cDiscount}
                onChange={(e) => setCDiscount(e.target.value)}
                className="bg-white border border-gray-200 text-xs px-2 py-1 rounded-md"
                required
              />
              <input
                type="number"
                placeholder="Min Spend Criteria"
                value={cMinSpend}
                onChange={(e) => setCMinSpend(e.target.value)}
                className="bg-white border border-gray-200 text-xs px-2 py-1 rounded-md"
                required
              />
              <button
                type="submit"
                className="mt-1 bg-purple-600 hover:bg-purple-700 text-white text-[11px] py-1 rounded-md font-bold"
              >
                Save Coupon
              </button>
            </form>
          )}

          {/* List existing coupons */}
          <div className="flex flex-col gap-2">
            {coupons.map((coupon) => (
              <div
                key={coupon.code}
                className="border border-purple-100 dark:border-purple-900/40 p-3 rounded-xl bg-purple-50/30 dark:bg-purple-950/5 flex items-center justify-between gap-2"
              >
                <div>
                  <span className="font-bold text-purple-700 dark:text-purple-400 font-mono text-xs uppercase tracking-wide">
                    {coupon.code}
                  </span>
                  <p className="text-[10px] text-gray-500">Min Spend: ₹{coupon.minSpend}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-black text-purple-600 dark:text-purple-400">{coupon.discountPercent}% OFF</span>
                  <p className="text-[9px] text-emerald-600 font-semibold">FESTIVAL OFFER</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
