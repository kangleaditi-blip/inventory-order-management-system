import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDashboardSummary } from '../services/api';
import { CardSkeleton, TableSkeleton } from '../components/SkeletonLoader';
import toast from 'react-hot-toast';
import { 
  Boxes, 
  Users, 
  Truck, 
  DollarSign, 
  AlertTriangle, 
  ShoppingBag, 
  Receipt, 
  RefreshCw,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  Clock,
  Ban
} from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchSummary = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);

    try {
      const data = await getDashboardSummary();
      setSummary(data);
      if (isManual) toast.success('Dashboard statistics updated');
    } catch (err) {
      toast.error('Failed to load dashboard summary');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const getStatusBadge = (status) => {
    if (status === 'COMPLETED' || status === 'RECEIVED') {
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
          <CheckCircle2 className="w-3 h-3" />
          <span>{status}</span>
        </span>
      );
    }
    if (status === 'PENDING') {
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/30">
          <Clock className="w-3 h-3" />
          <span>PENDING</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-rose-500/10 text-rose-400 border border-rose-500/30">
        <Ban className="w-3 h-3" />
        <span>{status}</span>
      </span>
    );
  };

  return (
    <div className="space-y-8">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-sky-950/60 to-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-sky-500/10 border border-sky-500/30 rounded-full text-sky-400 text-xs font-semibold">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Real-Time Business Overview</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Welcome back, {user?.name}!
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Here is your core inventory health, order fulfillment pipeline, and revenue summary.
            </p>
          </div>

          <button
            onClick={() => fetchSummary(true)}
            disabled={refreshing || loading}
            className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700/80 text-slate-200 border border-slate-700 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 active:scale-95 shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-sky-400' : ''}`} />
            <span>Refresh Stats</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Metrics Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          
          {/* Total Revenue Card */}
          <div className="bg-gradient-to-br from-emerald-950/40 to-slate-900 border border-emerald-500/30 rounded-2xl p-5 shadow-xl hover:shadow-emerald-500/10 hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-emerald-300">Total Revenue</span>
              <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>
            <div>
              <div className="text-2xl font-extrabold font-mono text-emerald-400">
                ${Number(summary?.totalRevenue || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Completed Sales Orders</div>
            </div>
          </div>

          {/* Total Products Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl hover:shadow-2xl hover:-translate-y-1 hover:border-slate-700 transition-all duration-200 flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Catalog Products</span>
              <div className="p-2.5 bg-sky-500/10 border border-sky-500/20 rounded-xl text-sky-400">
                <Boxes className="w-5 h-5" />
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono text-slate-100">
                {summary?.totalProducts || 0}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Active Catalog Items</div>
            </div>
          </div>

          {/* Low Stock Alerts Card */}
          <div className={`border rounded-2xl p-5 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between space-y-3 ${
            (summary?.lowStockCount || 0) > 0 
              ? 'bg-amber-950/30 border-amber-500/40 hover:border-amber-500/60' 
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}>
            <div className="flex items-center justify-between">
              <span className={`text-xs font-medium ${(summary?.lowStockCount || 0) > 0 ? 'text-amber-300' : 'text-slate-400'}`}>
                Low Stock Alerts
              </span>
              <div className={`p-2.5 rounded-xl border ${(summary?.lowStockCount || 0) > 0 ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'bg-slate-800 text-slate-500 border-slate-700'}`}>
                <AlertTriangle className="w-5 h-5" />
              </div>
            </div>
            <div>
              <div className={`text-2xl font-bold font-mono ${(summary?.lowStockCount || 0) > 0 ? 'text-amber-400' : 'text-slate-100'}`}>
                {summary?.lowStockCount || 0}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Stock &lt; Reorder Threshold</div>
            </div>
          </div>

          {/* Total Customers Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl hover:shadow-2xl hover:-translate-y-1 hover:border-slate-700 transition-all duration-200 flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Total Customers</span>
              <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono text-slate-100">
                {summary?.totalCustomers || 0}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Registered Clients</div>
            </div>
          </div>

          {/* Total Suppliers Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl hover:shadow-2xl hover:-translate-y-1 hover:border-slate-700 transition-all duration-200 flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Total Suppliers</span>
              <div className="p-2.5 bg-purple-500/10 border border-purple-500/20 rounded-xl text-purple-400">
                <Truck className="w-5 h-5" />
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono text-slate-100">
                {summary?.totalSuppliers || 0}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Active Vendors</div>
            </div>
          </div>

        </div>
      )}

      {/* Low Stock Products Warning Section */}
      {!loading && summary?.lowStockProducts && summary.lowStockProducts.length > 0 && (
        <div className="bg-amber-950/20 border border-amber-500/30 rounded-2xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-amber-500/20 pb-3">
            <div className="flex items-center space-x-2 text-amber-400">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="font-bold text-sm text-amber-200">
                Low Stock Products Requiring Replenishment ({summary.lowStockProducts.length})
              </h3>
            </div>
            <Link 
              to="/products" 
              className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center space-x-1 group"
            >
              <span>Manage Products</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {summary.lowStockProducts.map((prod) => (
              <div 
                key={prod.id}
                className="bg-slate-950/80 border border-amber-500/20 rounded-xl p-3.5 flex items-center justify-between hover:border-amber-500/40 transition-all duration-200"
              >
                <div>
                  <div className="font-semibold text-xs text-slate-100">{prod.name}</div>
                  <div className="text-[11px] text-slate-500 font-mono">SKU: {prod.sku}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold font-mono text-rose-400">
                    Stock: {prod.stockQuantity}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    Reorder: {prod.reorderLevel}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Orders Tables Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent Sales Orders Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Receipt className="w-5 h-5 text-sky-400" />
                <h3 className="font-bold text-slate-100 text-sm">Recent Sales Orders</h3>
              </div>
              <Link 
                to="/sales-orders" 
                className="text-xs text-sky-400 hover:text-sky-300 font-semibold flex items-center space-x-1 group"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            {loading ? (
              <TableSkeleton rows={4} columns={5} />
            ) : (!summary?.recentSalesOrders || summary.recentSalesOrders.length === 0) ? (
              <div className="py-12 text-center text-xs text-slate-500">
                No recent sales orders recorded.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="p-3">SO #</th>
                      <th className="p-3">Customer</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Amount</th>
                      <th className="p-3 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {summary.recentSalesOrders.map((so) => (
                      <tr key={so.id} className="hover:bg-slate-800/40 transition-colors duration-150">
                        <td className="p-3 font-mono font-semibold text-sky-400">
                          SO-#{so.id}
                        </td>
                        <td className="p-3 font-medium text-slate-100">
                          {so.customerName}
                        </td>
                        <td className="p-3">
                          {getStatusBadge(so.status)}
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-emerald-400">
                          ${Number(so.totalAmount).toFixed(2)}
                        </td>
                        <td className="p-3 text-right text-slate-400">
                          {so.createdAt ? new Date(so.createdAt).toLocaleDateString() : 'N/A'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Recent Purchase Orders Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <ShoppingBag className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-slate-100 text-sm">Recent Purchase Orders</h3>
              </div>
              <Link 
                to="/purchase-orders" 
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center space-x-1 group"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            {loading ? (
              <TableSkeleton rows={4} columns={5} />
            ) : (!summary?.recentPurchaseOrders || summary.recentPurchaseOrders.length === 0) ? (
              <div className="py-12 text-center text-xs text-slate-500">
                No recent purchase orders recorded.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="p-3">PO #</th>
                      <th className="p-3">Supplier</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Amount</th>
                      <th className="p-3 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {summary.recentPurchaseOrders.map((po) => (
                      <tr key={po.id} className="hover:bg-slate-800/40 transition-colors duration-150">
                        <td className="p-3 font-mono font-semibold text-sky-400">
                          PO-#{po.id}
                        </td>
                        <td className="p-3 font-medium text-slate-100">
                          {po.supplierName}
                        </td>
                        <td className="p-3">
                          {getStatusBadge(po.status)}
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-slate-100">
                          ${Number(po.totalAmount).toFixed(2)}
                        </td>
                        <td className="p-3 text-right text-slate-400">
                          {po.createdAt ? new Date(po.createdAt).toLocaleDateString() : 'N/A'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
