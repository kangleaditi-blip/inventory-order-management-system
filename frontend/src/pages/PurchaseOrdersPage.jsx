import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getPurchaseOrders, createPurchaseOrder, receivePurchaseOrder, getSuppliers, getProducts } from '../services/api';
import { TableSkeleton } from '../components/SkeletonLoader';
import toast from 'react-hot-toast';
import { 
  ShoppingBag, 
  Plus, 
  Search, 
  X, 
  Loader2, 
  AlertCircle,
  CheckCircle2,
  Clock,
  Trash2,
  Eye,
  ShieldAlert,
  Calendar,
  Building2,
  DollarSign,
  PackageCheck
} from 'lucide-react';

export default function PurchaseOrdersPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [orders, setOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Order Details Modal
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Create Form Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [formItems, setFormItems] = useState([
    { productId: '', quantity: 1, costPrice: '' }
  ]);

  // Receiving status tracking
  const [receivingId, setReceivingId] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [ordersData, suppliersData, productsData] = await Promise.all([
        getPurchaseOrders(),
        getSuppliers(),
        getProducts()
      ]);
      setOrders(ordersData || []);
      setSuppliers(suppliersData || []);
      setProducts(productsData || []);
    } catch (error) {
      toast.error('Failed to load purchase orders data');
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
      (order.supplierName && order.supplierName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (order.createdBy && order.createdBy.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'ALL' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleOpenCreateModal = () => {
    if (!isAdmin) {
      toast.error('Only ADMIN users can create purchase orders.');
      return;
    }
    setSelectedSupplierId('');
    setFormItems([{ productId: '', quantity: 1, costPrice: '' }]);
    setIsCreateModalOpen(true);
  };

  const handleAddItemRow = () => {
    setFormItems([...formItems, { productId: '', quantity: 1, costPrice: '' }]);
  };

  const handleRemoveItemRow = (index) => {
    if (formItems.length === 1) {
      toast.error('Order must have at least one product item');
      return;
    }
    setFormItems(formItems.filter((_, i) => i !== index));
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...formItems];
    updated[index][field] = value;

    if (field === 'productId' && value) {
      const selectedProd = products.find(p => p.id === Number(value));
      if (selectedProd && (!updated[index].costPrice || updated[index].costPrice === '')) {
        updated[index].costPrice = selectedProd.costPrice || selectedProd.price || 0;
      }
    }
    setFormItems(updated);
  };

  const runningTotal = formItems.reduce((sum, item) => {
    const qty = Number(item.quantity) || 0;
    const price = Number(item.costPrice) || 0;
    return sum + (qty * price);
  }, 0);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSupplierId) {
      toast.error('Please select a supplier');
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
      if (item.costPrice === '' || Number(item.costPrice) < 0) {
        toast.error(`Invalid cost price for item #${i + 1}`);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const payload = {
        supplierId: Number(selectedSupplierId),
        items: formItems.map(item => ({
          productId: Number(item.productId),
          quantity: Number(item.quantity),
          costPrice: Number(item.costPrice)
        }))
      };

      await createPurchaseOrder(payload);
      toast.success('Purchase Order created successfully!');
      setIsCreateModalOpen(false);
      fetchData();
    } catch (error) {
      const msg = error.response?.data?.error || error.response?.data?.message || 'Failed to create purchase order';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReceiveOrder = async (orderId) => {
    if (!isAdmin) {
      toast.error('Only ADMIN users can mark purchase orders as RECEIVED');
      return;
    }

    setReceivingId(orderId);
    try {
      await receivePurchaseOrder(orderId);
      toast.success(`Purchase Order #${orderId} marked as RECEIVED! Product stock updated.`);
      fetchData();
    } catch (error) {
      const msg = error.response?.data?.error || 'Failed to receive purchase order';
      toast.error(msg);
    } finally {
      setReceivingId(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'RECEIVED':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>RECEIVED</span>
          </span>
        );
      case 'PENDING':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <Clock className="w-3.5 h-3.5" />
            <span>PENDING</span>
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
            <ShoppingBag className="w-6 h-6 text-sky-400" />
            <h1 className="text-xl font-bold text-slate-100">Purchase Orders</h1>
          </div>
          <p className="text-xs text-slate-400">
            Order inventory stock from suppliers and manage incoming shipments.
          </p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          disabled={!isAdmin}
          className={`flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 shadow-lg ${
            isAdmin
              ? 'bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white shadow-sky-500/25 active:scale-95'
              : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
          }`}
          title={!isAdmin ? 'Admin role required to create PO' : 'Create PO'}
        >
          <Plus className="w-4 h-4" />
          <span>Create Purchase Order</span>
        </button>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search PO #, supplier..."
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
            <option value="PENDING">PENDING</option>
            <option value="RECEIVED">RECEIVED</option>
          </select>
        </div>

        <div className="flex items-center space-x-2 text-xs text-slate-400 bg-slate-900 border border-slate-800 px-3.5 py-2 rounded-xl shadow-md">
          <ShoppingBag className="w-3.5 h-3.5 text-sky-400" />
          <span>Total Orders: <strong className="text-slate-200">{filteredOrders.length}</strong></span>
        </div>
      </div>

      {!isAdmin && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 text-xs text-amber-300 flex items-center space-x-2">
          <ShieldAlert className="w-4 h-4 shrink-0 text-amber-400" />
          <span>You are logged in as <strong>STAFF</strong>. You can view Purchase Orders. Creating new orders or marking orders as RECEIVED requires <strong>ADMIN</strong> privileges.</span>
        </div>
      )}

      {/* Orders Table Container */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        {loading ? (
          <TableSkeleton rows={5} columns={7} />
        ) : filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center space-y-4">
            <div className="p-4 bg-slate-800/80 border border-slate-700/80 rounded-2xl text-sky-400">
              <ShoppingBag className="w-10 h-10" />
            </div>
            <div className="space-y-1 max-w-sm">
              <h3 className="text-base font-bold text-slate-200">
                {searchTerm || statusFilter !== 'ALL' ? 'No matching orders found' : 'No Purchase Orders Created Yet'}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {searchTerm || statusFilter !== 'ALL'
                  ? 'No purchase orders match your filters. Try resetting search criteria.'
                  : 'Click "Create Purchase Order" above to initiate a new inventory replenishment.'
                }
              </p>
            </div>
            {isAdmin && !searchTerm && statusFilter === 'ALL' && (
              <button
                onClick={handleOpenCreateModal}
                className="flex items-center space-x-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-sky-500/20 transition-all duration-200 active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Create First Purchase Order</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-950/80 text-xs text-slate-400 uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4 font-semibold w-24">PO #</th>
                  <th className="px-6 py-4 font-semibold">Supplier</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Items</th>
                  <th className="px-6 py-4 font-semibold">Total Amount</th>
                  <th className="px-6 py-4 font-semibold">Created By</th>
                  <th className="px-6 py-4 font-semibold text-right w-44">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-800/40 transition-colors duration-150">
                    <td className="px-6 py-4 font-mono text-xs text-sky-400 font-semibold">
                      PO-#{order.id}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-100">
                      <div className="flex items-center space-x-2">
                        <Building2 className="w-4 h-4 text-slate-500" />
                        <span>{order.supplierName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(order.status)}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-400">
                      {order.items?.length || 0} line item(s)
                    </td>
                    <td className="px-6 py-4 font-mono font-semibold text-slate-100">
                      ${Number(order.totalAmount).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-400">
                      {order.createdBy || 'Admin'}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="p-1.5 rounded-lg border bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-sky-300 border-slate-700 transition-all duration-200 active:scale-95"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {order.status === 'PENDING' && (
                        <button
                          onClick={() => handleReceiveOrder(order.id)}
                          disabled={!isAdmin || receivingId === order.id}
                          className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all duration-200 active:scale-95 ${
                            isAdmin 
                              ? 'bg-emerald-950/50 hover:bg-emerald-900/80 text-emerald-400 border-emerald-800' 
                              : 'bg-slate-900 text-slate-600 border-slate-800 cursor-not-allowed'
                          }`}
                          title={isAdmin ? 'Mark as Received & Update Stock' : 'Admin role required'}
                        >
                          {receivingId === order.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <PackageCheck className="w-3.5 h-3.5" />
                          )}
                          <span>Receive</span>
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
                <ShoppingBag className="w-5 h-5 text-sky-400" />
                <h3 className="font-bold text-slate-100 text-base">
                  Purchase Order PO-#{selectedOrder.id}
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
                  <div className="text-slate-500">Supplier</div>
                  <div className="font-semibold text-slate-200 mt-0.5">{selectedOrder.supplierName}</div>
                </div>
                <div>
                  <div className="text-slate-500">Created By</div>
                  <div className="font-semibold text-slate-200 mt-0.5">{selectedOrder.createdBy || 'Admin'}</div>
                </div>
                <div>
                  <div className="text-slate-500">Created Date</div>
                  <div className="font-semibold text-slate-200 mt-0.5">
                    {selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toLocaleString() : 'N/A'}
                  </div>
                </div>
                {selectedOrder.receivedAt && (
                  <div>
                    <div className="text-slate-500">Received Date</div>
                    <div className="font-semibold text-emerald-400 mt-0.5">
                      {new Date(selectedOrder.receivedAt).toLocaleString()}
                    </div>
                  </div>
                )}
                <div>
                  <div className="text-slate-500">Total Amount</div>
                  <div className="font-mono text-sm font-bold text-sky-400 mt-0.5">
                    ${Number(selectedOrder.totalAmount).toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Order Items</h4>
                <div className="border border-slate-800 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="p-3">Product</th>
                        <th className="p-3">SKU</th>
                        <th className="p-3 text-right">Qty</th>
                        <th className="p-3 text-right">Cost Price</th>
                        <th className="p-3 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {selectedOrder.items?.map((item, idx) => (
                        <tr key={idx}>
                          <td className="p-3 font-medium text-slate-100">{item.productName}</td>
                          <td className="p-3 font-mono text-slate-400">{item.productSku}</td>
                          <td className="p-3 text-right font-mono font-semibold">{item.quantity}</td>
                          <td className="p-3 text-right font-mono">${Number(item.costPrice).toFixed(2)}</td>
                          <td className="p-3 text-right font-mono font-bold text-sky-400">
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

      {/* CREATE PURCHASE ORDER MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50 shrink-0">
              <h3 className="font-bold text-slate-100 text-base flex items-center space-x-2">
                <ShoppingBag className="w-5 h-5 text-sky-400" />
                <span>Create Purchase Order</span>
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
                  Select Supplier <span className="text-rose-400">*</span>
                </label>
                <select
                  value={selectedSupplierId}
                  onChange={(e) => setSelectedSupplierId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-sky-500 transition-all"
                >
                  <option value="">-- Choose a Supplier --</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.contactEmail || 'No email'})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                    Order Products & Quantities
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
                    const lineSubtotal = (Number(item.quantity) || 0) * (Number(item.costPrice) || 0);
                    return (
                      <div key={index} className="flex flex-col sm:flex-row items-center gap-2.5 bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                        <div className="flex-1 w-full">
                          <select
                            value={item.productId}
                            onChange={(e) => handleItemChange(index, 'productId', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500 transition-all"
                          >
                            <option value="">Select Product...</option>
                            {products.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} (SKU: {p.sku} | Stock: {p.stockQuantity})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="w-full sm:w-28">
                          <input
                            type="number"
                            min="1"
                            placeholder="Qty"
                            value={item.quantity}
                            onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-sky-500 transition-all"
                          />
                        </div>

                        <div className="w-full sm:w-32">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="Cost Price ($)"
                            value={item.costPrice}
                            onChange={(e) => handleItemChange(index, 'costPrice', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-sky-500 transition-all"
                          />
                        </div>

                        <div className="w-full sm:w-28 text-right font-mono text-xs font-bold text-sky-400 shrink-0">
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

              <div className="flex items-center justify-between bg-slate-950 border border-slate-800 p-4 rounded-xl">
                <div className="text-xs text-slate-400">Total Purchase Order Cost:</div>
                <div className="text-xl font-bold font-mono text-sky-400">${runningTotal.toFixed(2)}</div>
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
                  disabled={isSubmitting}
                  className="flex items-center space-x-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs font-semibold px-5 py-2.5 rounded-xl shadow-lg shadow-sky-500/20 transition-all duration-200 active:scale-95 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting PO...</span>
                    </>
                  ) : (
                    <span>Submit Purchase Order</span>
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
