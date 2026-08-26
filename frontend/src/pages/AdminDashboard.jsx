import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { AddUserModal } from '../components/AddUserModal';
import { AddStoreModal } from '../components/AddStoreModal';
import axiosInstance from '../api/axiosInstance';
import {
  Users,
  Store,
  Star,
  UserPlus,
  PlusCircle,
  Search,
  ArrowUpDown,
  Filter,
  Shield,
  ShoppingBag,
  UserCheck,
  Eye,
  X
} from 'lucide-react';

export const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'stores'

  // User tab states
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [userSortBy, setUserSortBy] = useState('name');
  const [userOrder, setUserOrder] = useState('asc');
  const [loadingUsers, setLoadingUsers] = useState(true);

  // Store tab states
  const [stores, setStores] = useState([]);
  const [storeSearch, setStoreSearch] = useState('');
  const [storeSortBy, setStoreSortBy] = useState('name');
  const [storeOrder, setStoreOrder] = useState('asc');
  const [loadingStores, setLoadingStores] = useState(true);

  // Modals
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isAddStoreOpen, setIsAddStoreOpen] = useState(false);
  const [selectedUserDetail, setSelectedUserDetail] = useState(null);

  useEffect(() => {
    fetchStats();
    fetchUsers();
    fetchStores();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axiosInstance.get('/admin/dashboard-stats');
      setStats(res.data);
    } catch (err) {
      console.error('Failed to fetch dashboard stats:', err);
    }
  };

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await axiosInstance.get('/admin/users', {
        params: {
          search: userSearch,
          role: roleFilter,
          sortBy: userSortBy,
          order: userOrder
        }
      });
      setUsers(res.data);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchStores = async () => {
    setLoadingStores(true);
    try {
      const res = await axiosInstance.get('/admin/stores', {
        params: {
          search: storeSearch,
          sortBy: storeSortBy,
          order: storeOrder
        }
      });
      setStores(res.data);
    } catch (err) {
      console.error('Failed to fetch stores:', err);
    } finally {
      setLoadingStores(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [userSearch, roleFilter, userSortBy, userOrder]);

  useEffect(() => {
    fetchStores();
  }, [storeSearch, storeSortBy, storeOrder]);

  const toggleUserSort = (field) => {
    if (userSortBy === field) {
      setUserOrder(userOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setUserSortBy(field);
      setUserOrder('asc');
    }
  };

  const toggleStoreSort = (field) => {
    if (storeSortBy === field) {
      setStoreOrder(storeOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setStoreSortBy(field);
      setStoreOrder('asc');
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'ADMIN':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
            <Shield className="w-3 h-3" /> Admin
          </span>
        );
      case 'STORE_OWNER':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <ShoppingBag className="w-3 h-3" /> Store Owner
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
            <UserCheck className="w-3 h-3" /> Normal User
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-16">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Header Title & Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">System Admin Control Center</h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Manage platform users, stores, directory filters, and live analytics
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setIsAddUserOpen(true)}
              className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold shadow-lg shadow-indigo-500/25 transition-all flex items-center gap-2"
            >
              <UserPlus className="w-4 h-4" /> Add New User
            </button>
            <button
              onClick={() => setIsAddStoreOpen(true)}
              className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-lg shadow-emerald-500/25 transition-all flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4" /> Add New Store
            </button>
          </div>
        </div>

        {/* Dashboard Analytics Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center gap-4">
            <div className="p-3.5 bg-indigo-500/10 rounded-2xl border border-indigo-500/20 text-indigo-400">
              <Users className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-400">Total Registered Users</p>
              <p className="text-2xl font-black text-white mt-0.5">{stats.totalUsers}</p>
            </div>
          </div>

          <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center gap-4">
            <div className="p-3.5 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 text-emerald-400">
              <Store className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-400">Total Registered Stores</p>
              <p className="text-2xl font-black text-white mt-0.5">{stats.totalStores}</p>
            </div>
          </div>

          <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center gap-4">
            <div className="p-3.5 bg-amber-500/10 rounded-2xl border border-amber-500/20 text-amber-400">
              <Star className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-400">Total Submitted Ratings</p>
              <p className="text-2xl font-black text-white mt-0.5">{stats.totalRatings}</p>
            </div>
          </div>
        </div>

        {/* Management Directory Tabs */}
        <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden">
          <div className="border-b border-slate-800 px-6 py-4 flex items-center justify-between flex-wrap gap-4 bg-slate-900/50">
            <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setActiveTab('users')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 ${
                  activeTab === 'users'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Users className="w-4 h-4" /> Users Directory ({users.length})
              </button>
              <button
                onClick={() => setActiveTab('stores')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 ${
                  activeTab === 'stores'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Store className="w-4 h-4" /> Stores Directory ({stores.length})
              </button>
            </div>

            {/* Live Search & Role Filters */}
            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
              {activeTab === 'users' ? (
                <>
                  <div className="relative flex-1 sm:w-64">
                    <input
                      type="text"
                      placeholder="Search Name, Email, Address..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                  </div>

                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="">All Roles</option>
                    <option value="ADMIN">Admin</option>
                    <option value="NORMAL_USER">Normal User</option>
                    <option value="STORE_OWNER">Store Owner</option>
                  </select>
                </>
              ) : (
                <div className="relative flex-1 sm:w-64">
                  <input
                    type="text"
                    placeholder="Search Store Name, Email, Address..."
                    value={storeSearch}
                    onChange={(e) => setStoreSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                </div>
              )}
            </div>
          </div>

          {/* Directory Content Table */}
          {activeTab === 'users' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900/80 text-[11px] font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800">
                    <th className="py-3.5 px-6 cursor-pointer hover:text-white" onClick={() => toggleUserSort('name')}>
                      <div className="flex items-center gap-1">
                        User Name <ArrowUpDown className="w-3 h-3 text-slate-500" />
                      </div>
                    </th>
                    <th className="py-3.5 px-6 cursor-pointer hover:text-white" onClick={() => toggleUserSort('email')}>
                      <div className="flex items-center gap-1">
                        Email Address <ArrowUpDown className="w-3 h-3 text-slate-500" />
                      </div>
                    </th>
                    <th className="py-3.5 px-6 cursor-pointer hover:text-white" onClick={() => toggleUserSort('role')}>
                      <div className="flex items-center gap-1">
                        Role <ArrowUpDown className="w-3 h-3 text-slate-500" />
                      </div>
                    </th>
                    <th className="py-3.5 px-6">Address</th>
                    <th className="py-3.5 px-6">Store Rating</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {loadingUsers ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500 animate-pulse">
                        Loading user records...
                      </td>
                    </tr>
                  ) : users.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">
                        No users match the specified search query or role filter.
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-900/50 transition-colors">
                        <td className="py-3.5 px-6 font-semibold text-slate-100 truncate max-w-[200px]" title={u.name}>
                          {u.name}
                        </td>
                        <td className="py-3.5 px-6 text-slate-300 font-mono text-[11px] truncate max-w-[180px]" title={u.email}>
                          {u.email}
                        </td>
                        <td className="py-3.5 px-6">{getRoleBadge(u.role)}</td>
                        <td className="py-3.5 px-6 text-slate-400 truncate max-w-[220px]" title={u.address}>
                          {u.address}
                        </td>
                        <td className="py-3.5 px-6">
                          {u.role === 'STORE_OWNER' ? (
                            u.rating ? (
                              <span className="inline-flex items-center gap-1 text-amber-400 font-bold">
                                <Star className="w-3.5 h-3.5 fill-amber-400" /> {u.rating}
                              </span>
                            ) : (
                              <span className="text-slate-500 italic">No store assigned</span>
                            )
                          ) : (
                            <span className="text-slate-600 font-mono">N/A</span>
                          )}
                        </td>
                        <td className="py-3.5 px-6 text-right">
                          <button
                            onClick={() => setSelectedUserDetail(u)}
                            className="p-1.5 rounded-lg text-indigo-400 hover:text-white hover:bg-indigo-950/60 transition-colors"
                            title="View Full User Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900/80 text-[11px] font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800">
                    <th className="py-3.5 px-6 cursor-pointer hover:text-white" onClick={() => toggleStoreSort('name')}>
                      <div className="flex items-center gap-1">
                        Store Name <ArrowUpDown className="w-3 h-3 text-slate-500" />
                      </div>
                    </th>
                    <th className="py-3.5 px-6 cursor-pointer hover:text-white" onClick={() => toggleStoreSort('email')}>
                      <div className="flex items-center gap-1">
                        Store Email <ArrowUpDown className="w-3 h-3 text-slate-500" />
                      </div>
                    </th>
                    <th className="py-3.5 px-6">Store Manager (Owner)</th>
                    <th className="py-3.5 px-6">Address</th>
                    <th className="py-3.5 px-6 cursor-pointer hover:text-white" onClick={() => toggleStoreSort('rating')}>
                      <div className="flex items-center gap-1">
                        Overall Rating <ArrowUpDown className="w-3 h-3 text-slate-500" />
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {loadingStores ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500 animate-pulse">
                        Loading store records...
                      </td>
                    </tr>
                  ) : stores.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500">
                        No stores match the specified search query.
                      </td>
                    </tr>
                  ) : (
                    stores.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-900/50 transition-colors">
                        <td className="py-3.5 px-6 font-semibold text-slate-100">{s.name}</td>
                        <td className="py-3.5 px-6 text-slate-300 font-mono text-[11px]">{s.email}</td>
                        <td className="py-3.5 px-6 text-indigo-300 font-medium">{s.owner?.name || 'Unassigned'}</td>
                        <td className="py-3.5 px-6 text-slate-400 truncate max-w-[240px]" title={s.address}>
                          {s.address}
                        </td>
                        <td className="py-3.5 px-6">
                          <div className="flex items-center gap-1.5">
                            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                            <span className="font-bold text-amber-300">{s.overallRating}</span>
                            <span className="text-slate-500 text-[11px]">({s.totalRatings} ratings)</span>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* User Detail Modal */}
      {selectedUserDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setSelectedUserDetail(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-4">User Detail Profile</h3>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-400 font-semibold block">Full Name:</span>
                <span className="text-slate-100 text-sm font-medium">{selectedUserDetail.name}</span>
              </div>
              <div>
                <span className="text-slate-400 font-semibold block">Email Address:</span>
                <span className="text-slate-200 font-mono">{selectedUserDetail.email}</span>
              </div>
              <div>
                <span className="text-slate-400 font-semibold block">System Role:</span>
                <div className="mt-1">{getRoleBadge(selectedUserDetail.role)}</div>
              </div>
              <div>
                <span className="text-slate-400 font-semibold block">Address:</span>
                <span className="text-slate-200">{selectedUserDetail.address}</span>
              </div>
              {selectedUserDetail.role === 'STORE_OWNER' && (
                <div>
                  <span className="text-slate-400 font-semibold block">Managed Store Rating:</span>
                  <span className="text-amber-400 font-bold text-sm">
                    {selectedUserDetail.rating || 'No store assigned'}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800">
              <button
                onClick={() => setSelectedUserDetail(null)}
                className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      <AddUserModal
        isOpen={isAddUserOpen}
        onClose={() => setIsAddUserOpen(false)}
        onUserAdded={() => {
          fetchUsers();
          fetchStats();
        }}
      />

      {/* Add Store Modal */}
      <AddStoreModal
        isOpen={isAddStoreOpen}
        onClose={() => setIsAddStoreOpen(false)}
        onStoreAdded={() => {
          fetchStores();
          fetchStats();
        }}
      />
    </div>
  );
};
