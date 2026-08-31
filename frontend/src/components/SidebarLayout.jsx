import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Layers, 
  Truck, 
  Boxes,
  Users,
  ShoppingBag,
  Receipt,
  Activity,
  LogOut, 
  User, 
  Menu, 
  X, 
  Package, 
  Code2, 
  ExternalLink,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

export default function SidebarLayout() {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const allNavItems = [
    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: LayoutDashboard,
      description: 'Overview & Status'
    },
    {
      name: 'Categories',
      path: '/categories',
      icon: Layers,
      description: 'Product Classifications'
    },
    {
      name: 'Suppliers',
      path: '/suppliers',
      icon: Truck,
      description: 'Vendor Management'
    },
    {
      name: 'Products',
      path: '/products',
      icon: Boxes,
      description: 'Inventory Catalog'
    },
    {
      name: 'Customers',
      path: '/customers',
      icon: Users,
      description: 'Client Management'
    },
    {
      name: 'Purchase Orders',
      path: '/purchase-orders',
      icon: ShoppingBag,
      description: 'Stock Replenishment'
    },
    {
      name: 'Sales Orders',
      path: '/sales-orders',
      icon: Receipt,
      description: 'Order Fulfillment'
    },
    {
      name: 'Audit Logs',
      path: '/audit-logs',
      icon: Activity,
      description: 'System Audit Trail',
      adminOnly: true
    }
  ];

  const navItems = allNavItems.filter(item => !item.adminOnly || user?.role === 'ADMIN');

  const getPageTitle = () => {
    const current = allNavItems.find(item => item.path === location.pathname);
    return current ? current.name : 'Inventory System';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
      
      {/* Mobile Top Navigation Bar */}
      <div className="md:hidden border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-40 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-tr from-sky-500 to-indigo-600 rounded-xl shadow-md">
            <Package className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-sm text-slate-100">Inventory Hub</h1>
            <p className="text-[10px] text-slate-400">{getPageTitle()}</p>
          </div>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-xl transition"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside className={`
        fixed md:sticky top-0 z-50 md:z-30 h-screen w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between transition-transform duration-300 ease-in-out
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-5 space-y-6">
          
          {/* Sidebar Header */}
          <div className="flex items-center space-x-3 pb-5 border-b border-slate-800">
            <div className="p-2.5 bg-gradient-to-tr from-sky-500 to-indigo-600 rounded-xl shadow-lg shadow-sky-500/20">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-base text-slate-100 tracking-tight leading-tight">
                Inventory Pro
              </h1>
              <span className="text-[11px] text-sky-400 font-medium">Enterprise Portal</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-3 mb-2">
              Main Menu
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) => `
                    group flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium
                    ${isActive 
                      ? 'bg-gradient-to-r from-sky-500/20 to-indigo-500/20 text-sky-300 border border-sky-500/40 shadow-md shadow-sky-500/10 border-l-4 border-l-sky-400 font-semibold' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 hover:translate-x-0.5'
                    }
                  `}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className={`w-5 h-5 transition-colors ${isActive ? 'text-sky-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                    <span>{item.name}</span>
                  </div>
                  {isActive && <ChevronRight className="w-4 h-4 text-sky-400 animate-pulse" />}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer / User Card */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/50 space-y-3">
          <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800/80">
            <div className="flex items-center space-x-3 overflow-hidden">
              <div className="w-8 h-8 rounded-lg bg-sky-500/20 border border-sky-500/30 text-sky-400 flex items-center justify-center font-bold text-xs shrink-0">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div className="truncate text-left">
                <div className="text-xs font-semibold text-slate-200 truncate">{user?.name}</div>
                <div className="text-[10px] text-slate-400 truncate">{user?.email}</div>
              </div>
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
              user?.role === 'ADMIN' 
                ? 'bg-rose-500/10 text-rose-400 border-rose-500/30' 
                : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
            }`}>
              {user?.role}
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 text-xs font-semibold text-rose-300 hover:text-white bg-rose-950/40 hover:bg-rose-900/60 border border-rose-900/60 py-2.5 rounded-xl transition-all duration-200 active:scale-95"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Desktop Header */}
        <header className="hidden md:flex h-16 border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-20 px-8 items-center justify-between">
          <div className="flex items-center space-x-3">
            <h2 className="font-bold text-lg text-slate-100 tracking-tight">
              {getPageTitle()}
            </h2>
          </div>

          <div className="flex items-center space-x-4">
            <a 
              href="http://localhost:8080/swagger-ui.html" 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center space-x-1.5 text-xs font-medium text-slate-300 hover:text-sky-400 bg-slate-800 hover:bg-slate-700/80 px-3 py-1.5 rounded-lg border border-slate-700 transition-all duration-200"
            >
              <Code2 className="w-3.5 h-3.5 text-sky-400" />
              <span>API Swagger Docs</span>
              <ExternalLink className="w-3 h-3 ml-0.5 opacity-60" />
            </a>

            <div className="flex items-center space-x-2 bg-slate-950 border border-slate-800 px-3 py-1 rounded-xl text-xs text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Role: <strong className="text-slate-100">{user?.role}</strong></span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-fade-in" key={location.pathname}>
          <Outlet />
        </main>
      </div>

    </div>
  );
}
