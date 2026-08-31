import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getAuditLogs } from '../services/api';
import { TableSkeleton } from '../components/SkeletonLoader';
import toast from 'react-hot-toast';
import { 
  ShieldAlert, 
  Activity, 
  Clock, 
  RefreshCw, 
  ChevronLeft, 
  ChevronRight,
  Database,
  FileText
} from 'lucide-react';

export default function AuditLogsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [logsPage, setLogsPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [pageSize] = useState(10);

  const fetchAuditLogs = async (currentPage = page) => {
    setLoading(true);
    try {
      const data = await getAuditLogs(currentPage, pageSize);
      setLogsPage(data);
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.error || 'Failed to load audit logs';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchAuditLogs(page);
    }
  }, [isAdmin, page]);

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl mb-4 text-rose-400">
          <ShieldAlert className="w-12 h-12" />
        </div>
        <h2 className="text-xl font-bold text-slate-100 mb-2">Access Restricted</h2>
        <p className="text-sm text-slate-400 max-w-md">
          System audit logs are strictly restricted to system administrators. Please contact an admin if you require audit log access.
        </p>
      </div>
    );
  }

  const getActionBadge = (action = '') => {
    const act = action.toUpperCase();
    if (act.startsWith('CREATE')) {
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    } else if (act.startsWith('UPDATE')) {
      return 'bg-sky-500/10 text-sky-400 border-sky-500/30';
    } else if (act.startsWith('DELETE') || act.startsWith('CANCEL')) {
      return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
    } else if (act.startsWith('RECEIVE') || act.startsWith('COMPLETE')) {
      return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
    }
    return 'bg-slate-800 text-slate-300 border-slate-700';
  };

  const formatTimestamp = (ts) => {
    if (!ts) return 'N/A';
    try {
      const date = new Date(ts);
      return date.toLocaleString();
    } catch (e) {
      return ts;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur">
        <div>
          <div className="flex items-center space-x-3 mb-1">
            <div className="p-2 bg-indigo-500/10 border border-indigo-500/30 rounded-xl text-indigo-400">
              <Activity className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-slate-100 tracking-tight">Audit Trail Logs</h1>
          </div>
          <p className="text-xs text-slate-400 pl-10">
            Real-time record of administrative & transactional activities across the system.
          </p>
        </div>

        <button
          onClick={() => fetchAuditLogs(page)}
          disabled={loading}
          className="flex items-center justify-center space-x-2 px-4 py-2 bg-slate-800 hover:bg-slate-700/80 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition-all duration-200 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-sky-400' : ''}`} />
          <span>Refresh Logs</span>
        </button>
      </div>

      {/* Audit Logs Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="py-3.5 px-4">Timestamp</th>
                <th className="py-3.5 px-4">User</th>
                <th className="py-3.5 px-4">Action</th>
                <th className="py-3.5 px-4">Entity</th>
                <th className="py-3.5 px-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {loading ? (
                <TableSkeleton rows={5} columns={5} />
              ) : logsPage?.content?.length > 0 ? (
                logsPage.content.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                    
                    {/* Timestamp */}
                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-400 font-mono text-[11px]">
                      <div className="flex items-center space-x-2">
                        <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span>{formatTimestamp(log.timestamp)}</span>
                      </div>
                    </td>

                    {/* User */}
                    <td className="py-3.5 px-4 whitespace-nowrap font-medium text-slate-200">
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 rounded-full bg-sky-500/20 text-sky-400 border border-sky-500/30 flex items-center justify-center font-bold text-[10px] shrink-0">
                          {log.userName?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <span className="truncate max-w-[150px]">{log.userName || 'System'}</span>
                      </div>
                    </td>

                    {/* Action */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${getActionBadge(log.action)}`}>
                        {log.action}
                      </span>
                    </td>

                    {/* Entity */}
                    <td className="py-3.5 px-4 whitespace-nowrap font-mono text-slate-400 text-[11px]">
                      {log.entityType ? (
                        <div className="flex items-center space-x-1.5">
                          <Database className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span>{log.entityType} #{log.entityId}</span>
                        </div>
                      ) : (
                        <span className="text-slate-600">-</span>
                      )}
                    </td>

                    {/* Details */}
                    <td className="py-3.5 px-4 text-slate-300 max-w-xs truncate">
                      <div className="flex items-center space-x-1.5" title={log.details}>
                        <FileText className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span className="truncate">{log.details || '-'}</span>
                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-500">
                    No audit logs recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {logsPage && logsPage.totalPages > 0 && (
          <div className="px-6 py-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between">
            <div className="text-xs text-slate-400">
              Showing Page <strong className="text-slate-200">{logsPage.number + 1}</strong> of{' '}
              <strong className="text-slate-200">{logsPage.totalPages}</strong> ({logsPage.totalElements} total logs)
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setPage((prev) => Math.max(0, prev - 1))}
                disabled={logsPage.first || loading}
                className="p-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 rounded-lg border border-slate-700 transition"
                aria-label="Previous Page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <button
                onClick={() => setPage((prev) => prev + 1)}
                disabled={logsPage.last || loading}
                className="p-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 rounded-lg border border-slate-700 transition"
                aria-label="Next Page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
