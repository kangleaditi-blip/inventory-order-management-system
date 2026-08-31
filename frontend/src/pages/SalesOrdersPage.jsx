import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getSalesOrders, createSalesOrder, cancelSalesOrder, getCustomers, getProducts } from '../services/api';
import { TableSkeleton } from '../components/SkeletonLoader';
import toast from 'react-hot-toast';
import { 
  Receipt, 
  Plus, 
  Search, 
  X, 
  Loader2, 
  AlertCircle,
  CheckCircle2,
  Trash2,
  Eye,
  ShieldAlert,
  User,
  DollarSign,
  Ban,
  Boxes
} from 'lucide-react';

export default function SalesOrdersPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Order Details Modal
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Create Form Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [formItems, setFormItems] = useState([
    { productId: '', quantity: 1, salePrice: '' }
  ]);

  // Cancelling tracking
  const [cancellingId, setCancellingId] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [ordersData, customersData, productsData] = await Promise.all([
        getSalesOrders(),
        getCustomers(),
        getProducts()
      ]);
      setOrders(ordersData || []);
      setCustomers(customersData || []);
      setProducts(productsData || []);
    } catch (error) {
      toast.error('Failed to load sales orders data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.id.toString().includes(searchTerm) ||
      (order.customerName && order.customerName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (order.createdBy && order.createdBy.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'ALL' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleOpenCreateModal = () => {
    setSelectedCustomerId('');
    setFormItems([{ productId: '', quantity: 1, salePrice: '' }]);
    setIsCreateModalOpen(true);
  };

  const handleAddItemRow = () => {
    setFormItems([...formItems, { productId: '', quantity: 1, salePrice: '' }]);
  };

  const handleRemoveItemRow = (index) => {
    if (formItems.length === 1) {
      toast.error('Sales order must have at least one product item');
      return;
    }
    setFormItems(formItems.filter((_, i) => i !== index));
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...formItems];
    updated[index][field] = value;

    if (field === 'productId' && value) {
      const selectedProd = products.find(p => p.id === Number(value));
      if (selectedProd && (!updated[index].salePrice || updated[index].salePrice === '')) {
        updated[index].salePrice = selectedProd.price || 0;
      }
    }
    setFormItems(updated);
  };

  const checkStockExceeded = () => {
    for (let item of formItems) {
      if (item.productId) {
        const prod = products.find(p => p.id === Number(item.productId));
        if (prod) {
          const qty = Number(item.quantity) || 0;
          if (qty > prod.stockQuantity) {
            return {
              exceeded: true,
              productName: prod.name,
              requested: qty,
              available: prod.stockQuantity
            };
          }
        }
      }
    }
    return { exceeded: false };
  };

  const stockCheck = checkStockExceeded();

  const runningTotal = formItems.reduce((sum, item) => {
    const qty = Number(item.quantity) || 0;
    const price = Number(item.salePrice) || 0;
    return sum + (qty * price);
  }, 0);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCustomerId) {
      toast.error('Please select a customer');
      return;
    }

    if (stockCheck.exceeded) {
      toast.error(`Stock exceeded for ${stockCheck.productName}! Requested: ${stockCheck.requested}, Available: ${stockCheck.available}`);
      return;
    }

    for (let i = 0; i < formItems.length; i++) {
      const item = formItems[i];
      if (!item.productId) {
        toast.error(`Please select a product for item #${i + 1}`);
        return;
      }
      if (!item.quantity || Number(item.quantity) <= 0) {
        toast.error(`Quantity for item #${i + 1} must be at least 1`);
        return;
      }
      if (item.salePrice === '' || Number(item.salePrice) < 0) {
        toast.error(`Invalid sale price for item #${i + 1}`);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const payload = {
        customerId: Number(selectedCustomerId),
        items: formItems.map(item => ({
          productId: Number(item.productId),
          quantity: Number(item.quantity),
          salePrice: Number(item.salePrice)
        }))
      };

      await createSalesOrder(payload);
      toast.success('Sales Order completed & stock deducted successfully!');
      setIsCreateModalOpen(false);
      fetchData();
    } catch (error) {
      const msg = error.response?.data?.error || error.response?.data?.message || 'Failed to create sales order';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!isAdmin) {
      toast.error('Only ADMIN users can cancel sales orders');
      return;
    }

    setCancellingId(orderId);
    try {
      await cancelSalesOrder(orderId);
      toast.success(`Sales Order #${orderId} cancelled!`);
      fetchData();
    } catch (error) {
      const msg = error.response?.data?.error || 'Failed to cancel sales order';
      toast.error(msg);
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>COMPLETED</span>
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/30">
            <Ban className="w-3.5 h-3.5" />
            <span>CANCELLED</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-400 border border-slate-700">
            <span>{status}</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Receipt className="w-6 h-6 text-sky-400" />
            <h1 className="text-xl font-bold text-slate-100">Sales Orders</h1>
          </div>
          <p className="text-xs text-slate-400">
            Process customer sales orders with live inventory stock validation.
          </p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 shadow-lg bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white shadow-sky-500/25 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Create Sales Order</span>
        </button>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search SO #, customer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500/80 transition-all duration-200"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-sky-500 transition-all"
          >
            <option value="ALL">All Statuses</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>

        <div className="flex items-center space-x-2 text-xs text-slate-400 bg-slate-900 border border-slate-800 px-3.5 py-2 rounded-xl shadow-md">
          <Receipt className="w-3.5 h-3.5 text-sky-400" />
          <span>Total Sales Orders: <strong className="text-slate-200">{filteredOrders.length}</strong></span>
        </div>
      </div>

      {/* Orders Table Container */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        {loading ? (
          <TableSkeleton rows={5} columns={7} />
        ) : filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center space-y-4">
            <div className="p-4 bg-slate-800/80 border border-slate-700/80 rounded-2xl text-sky-400">
              <Receipt className="w-10 h-10" />
            </div>
            <div className="space-y-1 max-w-sm">
              <h3 className="text-base font-bold text-slate-200">
                {searchTerm || statusFilter !== 'ALL' ? 'No matching sales orders found' : 'No Sales Orders Created Yet'}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {searchTerm || statusFilter !== 'ALL'
                  ? 'No sales orders match your search criteria. Try resetting filters.'
                  : 'Click "Create Sales Order" above to log a new sales transaction.'
                }
              </p>
            </div>
            {!searchTerm && statusFilter === 'ALL' && (
              <button
                onClick={handleOpenCreateModal}
                className="flex items-center space-x-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-sky-500/20 transition-all duration-200 active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Create First Sales Order</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-950/80 text-xs text-slate-400 uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4 font-semibold w-24">SO #</th>
                  <th className="px-6 py-4 font-semibold">Customer</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Items</th>
                  <th className="px-6 py-4 font-semibold">Total Revenue</th>
                  <th className="px-6 py-4 font-semibold">Created By</th>
                  <th className="px-6 py-4 font-semibold text-right w-44">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-800/40 transition-colors duration-150">
                    <td className="px-6 py-4 font-mono text-xs text-sky-400 font-semibold">
                      SO-#{order.id}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-100">
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4 text-slate-500" />
                        <span>{order.customerName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(order.status)}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-400">
                      {order.items?.length || 0} line item(s)
                    </td>
                    <td className="px-6 py-4 font-mono font-semibold text-emerald-400">
                      ${Number(order.totalAmount).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-400">
                      {order.createdBy || 'Staff'}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="p-1.5 rounded-lg border bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-sky-300 border-slate-700 transition-all duration-200 active:scale-95"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {order.status !== 'CANCELLED' && (
                        <button
                          onClick={() => handleCancelOrder(order.id)}
                          disabled={!isAdmin || cancellingId === order.id}
                          className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all duration-200 active:scale-95 ${
                            isAdmin 
                              ? 'bg-rose-950/50 hover:bg-rose-900/80 text-rose-400 border-rose-800' 
                              : 'bg-slate-900 text-slate-600 border-slate-800 cursor-not-allowed'
                          }`}
                          title={isAdmin ? 'Cancel Sales Order' : 'Admin role required to cancel'}
                        >
                          {cancellingId === order.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Ban className="w-3.5 h-3.5" />
                          )}
                          <span>Cancel</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* VIEW ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
              <div className="flex items-center space-x-3">
                <Receipt className="w-5 h-5 text-sky-400" />
                <h3 className="font-bold text-slate-100 text-base">
                  Sales Order SO-#{selectedOrder.id}
                </h3>
                {getStatusBadge(selectedOrder.status)}
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-slate-400 hover:text-slate-200 p-1 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs">
                <div>
                  <div className="text-slate-500">Customer</div>
                  <div className="font-semibold text-slate-200 mt-0.5">{selectedOrder.customerName}</div>
                </div>
                <div>
                  <div className="text-slate-500">Customer Email</div>
                  <div className="font-semibold text-slate-200 mt-0.5">{selectedOrder.customerEmail || 'N/A'}</div>
                </div>
                <div>
                  <div className="text-slate-500">Created By</div>
                  <div className="font-semibold text-slate-200 mt-0.5">{selectedOrder.createdBy || 'Staff'}</div>
                </div>
                <div>
                  <div className="text-slate-500">Created Date</div>
                  <div className="font-semibold text-slate-200 mt-0.5">
                    {selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toLocaleString() : 'N/A'}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Total Revenue</div>
                  <div className="font-mono text-sm font-bold text-emerald-400 mt-0.5">
                    ${Number(selectedOrder.totalAmount).toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Items Sold</h4>
                <div className="border border-slate-800 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="p-3">Product</th>
                        <th className="p-3">SKU</th>
                        <th className="p-3 text-right">Qty</th>
                        <th className="p-3 text-right">Sale Price</th>
                        <th className="p-3 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {selectedOrder.items?.map((item, idx) => (
                        <tr key={idx}>
                          <td className="p-3 font-medium text-slate-100">{item.productName}</td>
                          <td className="p-3 font-mono text-slate-400">{item.productSku}</td>
                          <td className="p-3 text-right font-mono font-semibold">{item.quantity}</td>
                          <td className="p-3 text-right font-mono">${Number(item.salePrice).toFixed(2)}</td>
                          <td className="p-3 text-right font-mono font-bold text-emerald-400">
                            ${Number(item.subtotal).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-800 bg-slate-950/50 flex justify-end">
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE SALES ORDER MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50 shrink-0">
              <h3 className="font-bold text-slate-100 text-base flex items-center space-x-2">
                <Receipt className="w-5 h-5 text-sky-400" />
                <span>Create Sales Order</span>
              </h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 p-1 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-6 overflow-y-auto flex-1">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  Select Customer <span className="text-rose-400">*</span>
                </label>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-sky-500 transition-all"
                >
                  <option value="">-- Choose a Customer --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                    Products & Sale Quantities
                  </label>
                  <button
                    type="button"
                    onClick={handleAddItemRow}
                    className="flex items-center space-x-1 text-xs text-sky-400 hover:text-sky-300 font-semibold bg-sky-500/10 border border-sky-500/20 px-2.5 py-1 rounded-lg transition-all duration-200 active:scale-95"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Item</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {formItems.map((item, index) => {
                    const selectedProd = products.find(p => p.id === Number(item.productId));
                    const availStock = selectedProd ? selectedProd.stockQuantity : null;
                    const requestedQty = Number(item.quantity) || 0;
                    const isExceeded = availStock !== null && requestedQty > availStock;
                    const lineSubtotal = requestedQty * (Number(item.salePrice) || 0);

                    return (
                      <div key={index} className={`flex flex-col sm:flex-row items-center gap-2.5 bg-slate-950 p-3 rounded-xl border transition-all ${
                        isExceeded ? 'border-rose-500/80 bg-rose-950/10' : 'border-slate-800/80'
                      }`}>
                        <div className="flex-1 w-full space-y-1">
                          <select
                            value={item.productId}
                            onChange={(e) => handleItemChange(index, 'productId', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500 transition-all"
                          >
                            <option value="">Select Product...</option>
                            {products.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} (SKU: {p.sku})
                              </option>
                            ))}
                          </select>

                          {selectedProd && (
                            <div className="flex items-center space-x-2 text-[11px] px-1">
                              <span className="text-slate-400">Available Stock:</span>
                              <strong className={`font-mono ${availStock > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {availStock} units
                              </strong>
                            </div>
                          )}
                        </div>

                        <div className="w-full sm:w-28 space-y-1">
                          <input
                            type="number"
                            min="1"
                            placeholder="Qty"
                            value={item.quantity}
                            onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                            className={`w-full bg-slate-900 border rounded-lg px-3 py-1.5 text-xs text-slate-200 font-mono focus:outline-none transition-all ${
                              isExceeded ? 'border-rose-500 text-rose-300' : 'border-slate-800 focus:border-sky-500'
                            }`}
                          />
                          {isExceeded && (
                            <span className="text-[10px] text-rose-400 font-semibold block truncate">Exceeds stock!</span>
                          )}
                        </div>

                        <div className="w-full sm:w-32">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="Sale Price ($)"
                            value={item.salePrice}
                            onChange={(e) => handleItemChange(index, 'salePrice', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-sky-500 transition-all"
                          />
                        </div>

                        <div className="w-full sm:w-28 text-right font-mono text-xs font-bold text-emerald-400 shrink-0">
                          ${lineSubtotal.toFixed(2)}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveItemRow(index)}
                          className="p-1.5 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 rounded-lg transition-colors"
                          title="Remove row"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {stockCheck.exceeded && (
                <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 text-xs text-rose-300 flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>Cannot submit: Quantity requested for <strong>"{stockCheck.productName}"</strong> ({stockCheck.requested}) exceeds available stock ({stockCheck.available}).</span>
                </div>
              )}

              <div className="flex items-center justify-between bg-slate-950 border border-slate-800 p-4 rounded-xl">
                <div className="text-xs text-slate-400">Total Order Revenue:</div>
                <div className="text-xl font-bold font-mono text-emerald-400">${runningTotal.toFixed(2)}</div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || stockCheck.exceeded}
                  className={`flex items-center space-x-2 text-xs font-semibold px-5 py-2.5 rounded-xl shadow-lg transition-all duration-200 active:scale-95 ${
                    stockCheck.exceeded
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                      : 'bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white shadow-sky-500/20'
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Processing Sale...</span>
                    </>
                  ) : (
                    <span>Complete Sales Order</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
