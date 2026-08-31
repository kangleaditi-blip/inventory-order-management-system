import React, { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { getSuppliers, createSupplier, updateSupplier, deleteSupplier } from '../services/api';
import { TableSkeleton } from '../components/SkeletonLoader';
import toast from 'react-hot-toast';
import { 
  Truck, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  X, 
  Loader2, 
  AlertCircle,
  Building2,
  ShieldAlert,
  Mail,
  Phone,
  MapPin
} from 'lucide-react';

export default function SuppliersPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete modal state
  const [deletingSupplier, setDeletingSupplier] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      contactEmail: '',
      phone: '',
      address: ''
    }
  });

  const fetchSuppliers = async () => {
    setLoading(true);
    try {
      const data = await getSuppliers();
      setSuppliers(data || []);
    } catch (error) {
      const msg = error.response?.data?.error || 'Failed to load suppliers';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const filteredSuppliers = useMemo(() => {
    if (!searchTerm.trim()) return suppliers;
    const term = searchTerm.toLowerCase();
    return suppliers.filter(s => 
      s.name.toLowerCase().includes(term) || 
      (s.contactEmail && s.contactEmail.toLowerCase().includes(term)) ||
      (s.phone && s.phone.toLowerCase().includes(term)) ||
      (s.address && s.address.toLowerCase().includes(term))
    );
  }, [suppliers, searchTerm]);

  const handleOpenCreateModal = () => {
    if (!isAdmin) {
      toast.error('Only ADMIN users can create suppliers.');
      return;
    }
    setEditingSupplier(null);
    reset({ name: '', contactEmail: '', phone: '', address: '' });
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (supplier) => {
    if (!isAdmin) {
      toast.error('Only ADMIN users can edit suppliers.');
      return;
    }
    setEditingSupplier(supplier);
    setValue('name', supplier.name);
    setValue('contactEmail', supplier.contactEmail || '');
    setValue('phone', supplier.phone || '');
    setValue('address', supplier.address || '');
    setIsFormModalOpen(true);
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      if (editingSupplier) {
        await updateSupplier(editingSupplier.id, data);
        toast.success(`Supplier "${data.name}" updated successfully!`);
      } else {
        await createSupplier(data);
        toast.success(`Supplier "${data.name}" created successfully!`);
      }
      setIsFormModalOpen(false);
      reset();
      fetchSuppliers();
    } catch (error) {
      const message = error.response?.data?.error || error.response?.data?.message || 'Operation failed';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingSupplier) return;
    setIsDeleting(true);
    try {
      await deleteSupplier(deletingSupplier.id);
      toast.success(`Supplier "${deletingSupplier.name}" deleted successfully!`);
      setDeletingSupplier(null);
      fetchSuppliers();
    } catch (error) {
      const message = error.response?.data?.error || error.response?.data?.message || 'Failed to delete supplier';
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
            <Truck className="w-6 h-6 text-sky-400" />
            <h1 className="text-xl font-bold text-slate-100">Supplier Management</h1>
          </div>
          <p className="text-xs text-slate-400">
            Manage your vendors and purchase order source directory.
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
          title={!isAdmin ? 'Admin role required to create suppliers' : 'Add Supplier'}
        >
          <Plus className="w-4 h-4" />
          <span>Add Supplier</span>
        </button>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search suppliers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500/80 focus:ring-1 focus:ring-sky-500/50 transition-all duration-200"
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

        <div className="flex items-center space-x-2 text-xs text-slate-400 bg-slate-900 border border-slate-800 px-3.5 py-2 rounded-xl shadow-md">
          <Truck className="w-3.5 h-3.5 text-sky-400" />
          <span>Total Suppliers: <strong className="text-slate-200">{filteredSuppliers.length}</strong></span>
        </div>
      </div>

      {!isAdmin && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 text-xs text-amber-300 flex items-center space-x-2">
          <ShieldAlert className="w-4 h-4 shrink-0 text-amber-400" />
          <span>You are logged in as <strong>STAFF</strong>. You have read-only access to supplier records. Creating, editing, or deleting requires <strong>ADMIN</strong> role.</span>
        </div>
      )}

      {/* Suppliers Table Container */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        {loading ? (
          <TableSkeleton rows={5} columns={5} />
        ) : filteredSuppliers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center space-y-4">
            <div className="p-4 bg-slate-800/80 border border-slate-700/80 rounded-2xl text-sky-400">
              <Building2 className="w-10 h-10" />
            </div>
            <div className="space-y-1 max-w-sm">
              <h3 className="text-base font-bold text-slate-200">
                {searchTerm ? 'No matching suppliers found' : 'No Suppliers Created Yet'}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {searchTerm 
                  ? `No suppliers match "${searchTerm}". Try adjusting your search query.`
                  : 'Click "Add Supplier" above to add your first vendor supplier.'
                }
              </p>
            </div>
            {isAdmin && !searchTerm && (
              <button
                onClick={handleOpenCreateModal}
                className="flex items-center space-x-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-sky-500/20 transition-all duration-200 active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Create First Supplier</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-950/80 text-xs text-slate-400 uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4 font-semibold w-20">ID</th>
                  <th className="px-6 py-4 font-semibold">Supplier Name</th>
                  <th className="px-6 py-4 font-semibold">Contact Email & Phone</th>
                  <th className="px-6 py-4 font-semibold">Address</th>
                  <th className="px-6 py-4 font-semibold text-right w-32">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredSuppliers.map((supplier) => (
                  <tr key={supplier.id} className="hover:bg-slate-800/40 transition-colors duration-150">
                    <td className="px-6 py-4 font-mono text-xs text-sky-400 font-semibold">
                      #{supplier.id}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-100">
                      {supplier.name}
                    </td>
                    <td className="px-6 py-4 text-xs space-y-1">
                      <div className="flex items-center space-x-1.5 text-slate-300">
                        <Mail className="w-3.5 h-3.5 text-slate-500" />
                        <span>{supplier.contactEmail || 'N/A'}</span>
                      </div>
                      {supplier.phone && (
                        <div className="flex items-center space-x-1.5 text-slate-400">
                          <Phone className="w-3.5 h-3.5 text-slate-500" />
                          <span>{supplier.phone}</span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-400 max-w-xs truncate">
                      {supplier.address ? (
                        <div className="flex items-center space-x-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span className="truncate">{supplier.address}</span>
                        </div>
                      ) : (
                        <span className="text-slate-600 italic">No address provided</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEditModal(supplier)}
                        disabled={!isAdmin}
                        className={`p-1.5 rounded-lg border transition-all duration-200 active:scale-95 ${
                          isAdmin 
                            ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-sky-300 border-slate-700' 
                            : 'bg-slate-900 text-slate-600 border-slate-800 cursor-not-allowed'
                        }`}
                        title={isAdmin ? 'Edit Supplier' : 'Admin role required'}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeletingSupplier(supplier)}
                        disabled={!isAdmin}
                        className={`p-1.5 rounded-lg border transition-all duration-200 active:scale-95 ${
                          isAdmin 
                            ? 'bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 border-rose-900/60' 
                            : 'bg-slate-900 text-slate-600 border-slate-800 cursor-not-allowed'
                        }`}
                        title={isAdmin ? 'Delete Supplier' : 'Admin role required'}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT FORM MODAL */}
      {isFormModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
              <h3 className="font-bold text-slate-100 text-base flex items-center space-x-2">
                <Truck className="w-5 h-5 text-sky-400" />
                <span>{editingSupplier ? 'Edit Supplier' : 'Add New Supplier'}</span>
              </h3>
              <button
                onClick={() => setIsFormModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 p-1 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  Supplier Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Global Tech Distributors"
                  {...register('name', { required: 'Supplier name is required' })}
                  className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-all ${
                    errors.name ? 'border-rose-500' : 'border-slate-800 focus:border-sky-500'
                  }`}
                />
                {errors.name && (
                  <p className="text-xs text-rose-400 flex items-center space-x-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.name.message}</span>
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  Contact Email <span className="text-slate-500">(Optional)</span>
                </label>
                <input
                  type="email"
                  placeholder="e.g. sales@globaltech.com"
                  {...register('contactEmail')}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  Phone Number <span className="text-slate-500">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. +1 800-555-0199"
                  {...register('phone')}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  Address <span className="text-slate-500">(Optional)</span>
                </label>
                <textarea
                  rows={2}
                  placeholder="Vendor warehouse/hq address..."
                  {...register('address')}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-all"
                />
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
                    <span>{editingSupplier ? 'Update Supplier' : 'Create Supplier'}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingSupplier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center space-x-3 text-rose-400">
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-100 text-base">Delete Supplier</h3>
                <p className="text-xs text-slate-400">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3 rounded-xl border border-slate-800">
              Are you sure you want to delete <strong className="text-slate-100">"{deletingSupplier.name}"</strong>?
            </p>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                onClick={() => setDeletingSupplier(null)}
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
                  <span>Delete Supplier</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
