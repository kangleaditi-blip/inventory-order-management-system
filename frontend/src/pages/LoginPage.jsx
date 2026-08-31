import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Package, 
  Lock, 
  Mail, 
  User as UserIcon, 
  Shield, 
  ArrowRight, 
  Loader2, 
  CheckCircle2, 
  Sparkles,
  KeyRound
} from 'lucide-react';

export default function LoginPage() {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, register: registerUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  const { 
    register, 
    handleSubmit, 
    setValue,
    formState: { errors } 
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
      name: '',
      role: 'STAFF'
    }
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      if (isRegisterMode) {
        await registerUser(data.name, data.email, data.password, data.role);
      } else {
        await login(data.email, data.password);
      }
      navigate(from, { replace: true });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemoAccount = (role) => {
    if (role === 'ADMIN') {
      setValue('email', 'admin@inventory.com');
      setValue('password', 'admin123');
      setValue('name', 'Admin User');
      setValue('role', 'ADMIN');
    } else {
      setValue('email', 'staff@inventory.com');
      setValue('password', 'staff123');
      setValue('name', 'Staff Member');
      setValue('role', 'STAFF');
    }
    if (!isRegisterMode) {
      // In login mode, fill email & password
      setValue('email', role === 'ADMIN' ? 'admin@inventory.com' : 'staff@inventory.com');
      setValue('password', role === 'ADMIN' ? 'admin123' : 'staff123');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Dynamic background lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-sky-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center items-center space-x-3 mb-4">
          <div className="p-3 bg-gradient-to-tr from-sky-500 to-indigo-600 rounded-2xl shadow-xl shadow-sky-500/20">
            <Package className="w-8 h-8 text-white" />
          </div>
        </div>
        
        <h2 className="text-center text-3xl font-extrabold text-white tracking-tight">
          Inventory & Order System
        </h2>
        <p className="mt-2 text-center text-sm text-slate-400">
          {isRegisterMode ? 'Create a new staff or admin account' : 'Sign in to access your inventory dashboard'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        <div className="bg-slate-900/90 border border-slate-800 backdrop-blur-xl py-8 px-6 shadow-2xl rounded-2xl sm:px-10">
          
          {/* Tab Switcher */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800/80 mb-6">
            <button
              type="button"
              onClick={() => setIsRegisterMode(false)}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all duration-200 ${
                !isRegisterMode 
                  ? 'bg-sky-600 text-white shadow-md' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setIsRegisterMode(true)}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all duration-200 ${
                isRegisterMode 
                  ? 'bg-sky-600 text-white shadow-md' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Register Account
            </button>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
            
            {/* Full Name field (Register only) */}
            {isRegisterMode && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name</label>
                <div className="relative rounded-lg shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <UserIcon className="h-4 w-4 text-slate-500" />
                  </div>
                  <input
                    {...register('name', { required: isRegisterMode ? 'Name is required' : false })}
                    type="text"
                    placeholder="e.g. Sarah Jenkins"
                    className="block w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                  />
                </div>
                {errors.name && <p className="mt-1 text-[11px] text-rose-400">{errors.name.message}</p>}
              </div>
            )}

            {/* Email field */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Email Address</label>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-500" />
                </div>
                <input
                  {...register('email', { 
                    required: 'Email is required',
                    pattern: {
                      value: /\S+@\S+\.\S+/,
                      message: 'Entered value does not match email format'
                    }
                  })}
                  type="email"
                  placeholder="name@company.com"
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                />
              </div>
              {errors.email && <p className="mt-1 text-[11px] text-rose-400">{errors.email.message}</p>}
            </div>

            {/* Password field */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-slate-500" />
                </div>
                <input
                  {...register('password', { 
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters'
                    }
                  })}
                  type="password"
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                />
              </div>
              {errors.password && <p className="mt-1 text-[11px] text-rose-400">{errors.password.message}</p>}
            </div>

            {/* Role selection (Register only) */}
            {isRegisterMode && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Assign System Role</label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex items-center space-x-2 bg-slate-950 border border-slate-800 p-2.5 rounded-xl cursor-pointer hover:border-sky-500/50 transition">
                    <input
                      type="radio"
                      value="STAFF"
                      {...register('role')}
                      className="text-sky-600 focus:ring-sky-500 bg-slate-900 border-slate-700"
                    />
                    <div>
                      <div className="text-xs font-semibold text-slate-200">STAFF</div>
                      <div className="text-[10px] text-slate-400">Standard user</div>
                    </div>
                  </label>

                  <label className="flex items-center space-x-2 bg-slate-950 border border-slate-800 p-2.5 rounded-xl cursor-pointer hover:border-sky-500/50 transition">
                    <input
                      type="radio"
                      value="ADMIN"
                      {...register('role')}
                      className="text-sky-600 focus:ring-sky-500 bg-slate-900 border-slate-700"
                    />
                    <div>
                      <div className="text-xs font-semibold text-sky-400">ADMIN</div>
                      <div className="text-[10px] text-slate-400">Full system access</div>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex justify-center items-center space-x-2 py-3 px-4 border border-transparent rounded-xl shadow-lg text-xs font-bold text-white bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-all duration-200 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <span>{isRegisterMode ? 'Complete Registration' : 'Sign In to Dashboard'}</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Quick Demo Helper Section */}
          <div className="mt-6 pt-5 border-t border-slate-800/80">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-slate-400 flex items-center space-x-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Quick Test Credentials:</span>
              </span>
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => fillDemoAccount('ADMIN')}
                className="px-2.5 py-1.5 bg-slate-950 hover:bg-slate-800 text-sky-300 border border-slate-800 rounded-lg flex items-center justify-center space-x-1 transition"
              >
                <Shield className="w-3 h-3 text-sky-400" />
                <span>Fill Admin Demo</span>
              </button>

              <button
                type="button"
                onClick={() => fillDemoAccount('STAFF')}
                className="px-2.5 py-1.5 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-lg flex items-center justify-center space-x-1 transition"
              >
                <KeyRound className="w-3 h-3 text-indigo-400" />
                <span>Fill Staff Demo</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
