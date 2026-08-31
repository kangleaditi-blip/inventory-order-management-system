import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { getProducts, getCategories, getSuppliers, createProduct, updateProduct, deleteProduct } from '../services/api';
import { TableSkeleton } from '../components/SkeletonLoader';
import toast from 'react-hot-toast';
import { 
  Boxes, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  X, 
  Loader2, 
  AlertCircle,
  ShieldAlert,
  AlertTriangle,
  Package,
  CheckCircle2,
  DollarSign,
  Layers,
  Truck,
  Filter
} from 'lucide-react';

export default function ProductsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);

  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete modal state
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm();

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [catsData, suppsData] = await Promise.all([
        getCategories(),
        getSuppliers()
      ]);
      setCategories(catsData || []);
      setSuppliers(suppsData || []);
      await fetchProductsList();
    } catch (error) {
      toast.error('Failed to load initial metadata');
      setLoading(false);
    }
  };

  const fetchProductsList = async () => {
    try {
      const params = {};
      if (searchTerm.trim()) params.search = searchTerm.trim();
      if (selectedCategory) params.categoryId = selectedCategory;
      if (lowStockOnly) params.lowStock = true;

      const data = await getProducts(params);
      setProducts(data || []);
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProductsList();
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm, selectedCategory, lowStockOnly]);

  const handleOpenCreateModal = () => {
    if (!isAdmin) {
      toast.error('Only ADMIN users can create products.');
      return;
    }
    setEditingProduct(null);
    reset({
      name: '',
      sku: '',
      categoryId: '',
      supplierId: '',
      price: '',
      costPrice: '',
      stockQuantity: 0,
      reorderLevel: 10,
      imageUrl: ''
    });
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    if (!isAdmin) {
      toast.error('Only ADMIN users can edit products.');
      return;
    }
    setEditingProduct(product);
    setValue('name', product.name);
    setValue('sku', product.sku);
    setValue('categoryId', product.categoryId || '');
    setValue('supplierId', product.supplierId || '');
    setValue('price', product.price);
    setValue('costPrice', product.costPrice);
    setValue('stockQuantity', product.stockQuantity);
    setValue('reorderLevel', product.reorderLevel);
    setValue('imageUrl', product.imageUrl || '');
    setIsFormModalOpen(true);
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const payload = {
        name: data.name,
        sku: data.sku,
        categoryId: data.categoryId ? Number(data.categoryId) : null,
        supplierId: data.supplierId ? Number(data.supplierId) : null,
        price: Number(data.price),
        costPrice: Number(data.costPrice),
        stockQuantity: Number(data.stockQuantity),
        reorderLevel: Number(data.reorderLevel),
        imageUrl: data.imageUrl || null
      };

      if (editingProduct) {
        await updateProduct(editingProduct.id, payload);
        toast.success(`Product "${data.name}" updated successfully!`);
      } else {
        await createProduct(payload);
        toast.success(`Product "${data.name}" created successfully!`);
      }
      setIsFormModalOpen(false);
      reset();
      fetchProductsList();
    } catch (error) {
      const message = error.response?.data?.error || error.response?.data?.message || 'Operation failed';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingProduct) return;
    setIsDeleting(true);
    try {
      await deleteProduct(deletingProduct.id);
      toast.success(`Product "${deletingProduct.name}" deleted successfully!`);
      setDeletingProduct(null);
      fetchProductsList();
    } catch (error) {
      const message = error.response?.data?.error || error.response?.data?.message || 'Failed to delete product';
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Boxes className="w-6 h-6 text-sky-400" />
            <h1 className="text-xl font-bold text-slate-100">Product Inventory Catalog</h1>
          </div>
          <p className="text-xs text-slate-400">
            Manage stock quantities, cost prices, SKUs, and reorder levels.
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
          title={!isAdmin ? 'Admin role required to create products' : 'Add Product'}
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Control Bar: Search & Filters */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-900/60 border border-slate-800/80 p-4 rounded-2xl">
        
        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search by name, SKU..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500/80 transition-all duration-200"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category & Low Stock Filters */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          
          {/* Category Dropdown */}
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-slate-500 shrink-0" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-sky-500 transition-all"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Low Stock Toggle Button */}
          <button
            onClick={() => setLowStockOnly(!lowStockOnly)}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all duration-200 active:scale-95 ${
              lowStockOnly 
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm shadow-amber-500/10' 
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            <AlertTriangle className={`w-3.5 h-3.5 ${lowStockOnly ? 'text-amber-400' : 'text-slate-500'}`} />
            <span>Low Stock Only</span>
          </button>

          {/* Product Count Badge */}
          <div className="text-xs text-slate-400 bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl">
            Count: <strong className="text-slate-200">{products.length}</strong>
          </div>

        </div>
      </div>

      {!isAdmin && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 text-xs text-amber-300 flex items-center space-x-2">
          <ShieldAlert className="w-4 h-4 shrink-0 text-amber-400" />
          <span>You are logged in as <strong>STAFF</strong>. You have read-only access to products. Creating, editing, or deleting requires <strong>ADMIN</strong> role.</span>
        </div>
      )}

      {/* Products Table Container */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        {loading ? (
          <TableSkeleton rows={6} columns={7} />
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center space-y-4">
            <div className="p-4 bg-slate-800/80 border border-slate-700/80 rounded-2xl text-sky-400">
              <Package className="w-10 h-10" />
            </div>
            <div className="space-y-1 max-w-sm">
              <h3 className="text-base font-bold text-slate-200">
                {searchTerm || selectedCategory || lowStockOnly ? 'No matching products found' : 'No Products In Catalog'}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {searchTerm || selectedCategory || lowStockOnly
                  ? 'No products match your current filters. Try resetting the filters.'
                  : 'Click "Add Product" above to populate your inventory catalog.'
                }
              </p>
            </div>
            {isAdmin && !searchTerm && !selectedCategory && !lowStockOnly && (
              <button
                onClick={handleOpenCreateModal}
                className="flex items-center space-x-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-sky-500/20 transition-all duration-200 active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Create First Product</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-950/80 text-xs text-slate-400 uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4 font-semibold">Product Info</th>
                  <th className="px-6 py-4 font-semibold">SKU</th>
                  <th className="px-6 py-4 font-semibold">Category</th>
                  <th className="px-6 py-4 font-semibold">Supplier</th>
                  <th className="px-6 py-4 font-semibold text-right">Price / Cost</th>
                  <th className="px-6 py-4 font-semibold text-center">Stock Level</th>
                  <th className="px-6 py-4 font-semibold text-right w-28">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {products.map((product) => {
                  const isLowStock = product.stockQuantity < product.reorderLevel;
                  return (
                    <tr key={product.id} className="hover:bg-slate-800/40 transition-colors duration-150">
                      <td className="px-6 py-4 font-medium text-slate-100">
                        <div className="flex items-center space-x-3">
                          {product.imageUrl ? (
                            <img 
                              src={product.imageUrl} 
                              alt={product.name} 
                              className="w-9 h-9 rounded-lg object-cover bg-slate-950 border border-slate-800"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center font-bold text-xs shrink-0">
                              {product.name.charAt(0)}
                            </div>
                          )}
                          <div>
                            <div className="font-semibold text-slate-100">{product.name}</div>
                            <div className="text-[11px] text-slate-500 font-mono">ID: #{product.id}</div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 font-mono text-xs text-sky-400">
                        {product.sku}
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-300">
                        {product.categoryName ? (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                            <Layers className="w-3 h-3 text-sky-400" />
                            <span>{product.categoryName}</span>
                          </span>
                        ) : (
                          <span className="text-slate-600 italic">Uncategorized</span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-300">
                        {product.supplierName ? (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                            <Truck className="w-3 h-3 text-indigo-400" />
                            <span>{product.supplierName}</span>
                          </span>
                        ) : (
                          <span className="text-slate-600 italic">No supplier</span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-right font-mono text-xs">
                        <div className="font-semibold text-slate-100">${Number(product.price).toFixed(2)}</div>
                        <div className="text-slate-500 text-[11px]">Cost: ${Number(product.costPrice).toFixed(2)}</div>
                      </td>

                      <td className="px-6 py-4 text-center">
                        <div className="inline-flex flex-col items-center">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold font-mono border ${
                            isLowStock 
                              ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' 
                              : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          }`}>
                            {product.stockQuantity} units
                          </span>
                          <span className="text-[10px] text-slate-500 mt-0.5 font-mono">Reorder: {product.reorderLevel}</span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-right space-x-2">
                        <button
                          onClick={() => handleOpenEditModal(product)}
                          disabled={!isAdmin}
                          className={`p-1.5 rounded-lg border transition-all duration-200 active:scale-95 ${
                            isAdmin 
                              ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-sky-300 border-slate-700' 
                              : 'bg-slate-900 text-slate-600 border-slate-800 cursor-not-allowed'
                          }`}
                          title={isAdmin ? 'Edit Product' : 'Admin role required'}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeletingProduct(product)}
                          disabled={!isAdmin}
                          className={`p-1.5 rounded-lg border transition-all duration-200 active:scale-95 ${
                            isAdmin 
                              ? 'bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 border-rose-900/60' 
                              : 'bg-slate-900 text-slate-600 border-slate-800 cursor-not-allowed'
                          }`}
                          title={isAdmin ? 'Delete Product' : 'Admin role required'}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT FORM MODAL */}
      {isFormModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50 shrink-0">
              <h3 className="font-bold text-slate-100 text-base flex items-center space-x-2">
                <Boxes className="w-5 h-5 text-sky-400" />
                <span>{editingProduct ? 'Edit Product' : 'Add New Product'}</span>
              </h3>
              <button
                onClick={() => setIsFormModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 p-1 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4 overflow-y-auto flex-1">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300">
                    Product Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Ergonomic Office Chair"
                    {...register('name', { required: 'Product name is required' })}
                    className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-all ${
                      errors.name ? 'border-rose-500' : 'border-slate-800 focus:border-sky-500'
                    }`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">
                    SKU Code <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. CHAIR-ERG-01"
                    {...register('sku', { required: 'SKU is required' })}
                    className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2 text-sm text-slate-100 font-mono placeholder-slate-500 focus:outline-none transition-all ${
                      errors.sku ? 'border-rose-500' : 'border-slate-800 focus:border-sky-500'
                    }`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">Category</label>
                  <select
                    {...register('categoryId')}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-sky-500 transition-all"
                  >
                    <option value="">Select Category...</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">Supplier</label>
                  <select
                    {...register('supplierId')}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-sky-500 transition-all"
                  >
                    <option value="">Select Supplier...</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">
                    Selling Price ($) <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="199.99"
                    {...register('price', { required: 'Price is required' })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 font-mono focus:outline-none focus:border-sky-500 transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">
                    Cost Price ($) <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="120.00"
                    {...register('costPrice', { required: 'Cost price is required' })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 font-mono focus:outline-none focus:border-sky-500 transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">Stock Quantity</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    {...register('stockQuantity')}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 font-mono focus:outline-none focus:border-sky-500 transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">Reorder Threshold</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="10"
                    {...register('reorderLevel')}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 font-mono focus:outline-none focus:border-sky-500 transition-all"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300">Image URL <span className="text-slate-500">(Optional)</span></label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    {...register('imageUrl')}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-sky-500 transition-all"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => setIsFormModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center space-x-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-sky-500/20 transition-all duration-200 active:scale-95 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>{editingProduct ? 'Update Product' : 'Create Product'}</span>
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center space-x-3 text-rose-400">
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-100 text-base">Delete Product</h3>
                <p className="text-xs text-slate-400">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3 rounded-xl border border-slate-800">
              Are you sure you want to delete <strong className="text-slate-100">"{deletingProduct.name}"</strong>?
            </p>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                onClick={() => setDeletingProduct(null)}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="flex items-center space-x-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-rose-600/25 transition-all duration-200 active:scale-95 disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Product</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
