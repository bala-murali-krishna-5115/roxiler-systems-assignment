import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Store, LogOut, Key, UserCheck, Shield, ShoppingBag } from 'lucide-react';
import { ChangePasswordModal } from './ChangePasswordModal';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  const getRoleBadge = (role) => {
    switch (role) {
      case 'ADMIN':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
            <Shield className="w-3.5 h-3.5" /> System Admin
          </span>
        );
      case 'STORE_OWNER':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <ShoppingBag className="w-3.5 h-3.5" /> Store Owner
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
            <UserCheck className="w-3.5 h-3.5" /> Normal User
          </span>
        );
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 glass-panel border-b border-slate-800/80 bg-slate-950/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Store className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold bg-gradient-to-r from-white via-slate-200 to-indigo-300 bg-clip-text text-transparent">
                Store Pulse
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs text-indigo-400 font-medium px-2 py-0.5 rounded-md bg-indigo-950/60 border border-indigo-800/50">
                Rating Portal
              </span>
            </div>
          </div>

          {/* Right Action Menu */}
          {user && (
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div className="hidden md:flex flex-col text-right">
                <span className="text-sm font-semibold text-slate-100 truncate max-w-[200px]" title={user.name}>
                  {user.name}
                </span>
                <span className="text-xs text-slate-400 truncate max-w-[200px]" title={user.email}>
                  {user.email}
                </span>
              </div>

              {getRoleBadge(user.role)}

              <button
                onClick={() => setIsPasswordModalOpen(true)}
                className="p-2 text-slate-400 hover:text-white bg-slate-900/60 hover:bg-slate-800 rounded-lg border border-slate-700/60 transition-colors flex items-center gap-1.5 text-xs font-medium"
                title="Change Password"
              >
                <Key className="w-4 h-4 text-indigo-400" />
                <span className="hidden sm:inline">Password</span>
              </button>

              <button
                onClick={logout}
                className="p-2 text-rose-400 hover:text-rose-200 bg-rose-950/40 hover:bg-rose-900/60 rounded-lg border border-rose-800/50 transition-colors flex items-center gap-1.5 text-xs font-semibold"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {isPasswordModalOpen && (
        <ChangePasswordModal isOpen={isPasswordModalOpen} onClose={() => setIsPasswordModalOpen(false)} />
      )}
    </>
  );
};
