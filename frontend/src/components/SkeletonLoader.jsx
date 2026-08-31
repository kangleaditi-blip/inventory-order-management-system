import React from 'react';

export function TableSkeletonRow({ columns = 4 }) {
  return (
    <tr className="animate-skeleton border-b border-slate-800/60">
      {Array.from({ length: columns }).map((_, i) => (
        <td key={i} className="px-6 py-4">
          <div className="h-4 bg-slate-800 rounded-md w-3/4"></div>
        </td>
      ))}
    </tr>
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl animate-skeleton space-y-3">
      <div className="flex items-center justify-between">
        <div className="h-3 bg-slate-800 rounded w-1/3"></div>
        <div className="w-9 h-9 bg-slate-800 rounded-xl"></div>
      </div>
      <div className="h-7 bg-slate-800 rounded w-1/2 mt-2"></div>
      <div className="h-2.5 bg-slate-800/80 rounded w-2/3"></div>
    </div>
  );
}

export function TableSkeleton({ rows = 5, columns = 5 }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm text-slate-300">
        <thead className="bg-slate-950/80 text-xs text-slate-400 uppercase tracking-wider border-b border-slate-800">
          <tr>
            {Array.from({ length: columns }).map((_, i) => (
              <th key={i} className="px-6 py-4">
                <div className="h-3 bg-slate-800 rounded w-16 animate-skeleton"></div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/60">
          {Array.from({ length: rows }).map((_, i) => (
            <TableSkeletonRow key={i} columns={columns} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
