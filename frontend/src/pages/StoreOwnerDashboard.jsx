import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import axiosInstance from '../api/axiosInstance';
import { Store, Star, Users, MapPin, Mail, Calendar, AlertCircle } from 'lucide-react';

export const StoreOwnerDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOwnerDashboard();
  }, []);

  const fetchOwnerDashboard = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/owner/dashboard');
      setData(res.data);
    } catch (err) {
      console.error('Failed to fetch store owner dashboard:', err);
      setError(err.response?.data?.message || 'Could not load your store dashboard.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-16">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {loading ? (
          <div className="py-20 text-center text-slate-500 animate-pulse">
            Loading your store owner dashboard...
          </div>
        ) : error ? (
          <div className="max-w-xl mx-auto mt-10 p-6 glass-panel rounded-2xl border border-rose-500/20 text-rose-300 text-center">
            <AlertCircle className="w-10 h-10 text-rose-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-white mb-2">Store Assignment Notice</h3>
            <p className="text-xs text-slate-300 mb-4">{error}</p>
          </div>
        ) : data ? (
          <>
            {/* Header Store Overview Banner */}
            <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 mb-8 bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    Store Manager Dashboard
                  </span>
                  <h1 className="text-3xl font-extrabold text-white mt-2">{data.store.name}</h1>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 mt-2">
                    <span className="flex items-center gap-1 font-mono text-slate-300">
                      <Mail className="w-3.5 h-3.5 text-indigo-400" /> {data.store.email}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-indigo-400" /> {data.store.address}
                    </span>
                  </div>
                </div>

                {/* Rating Stat Card */}
                <div className="flex items-center gap-4 bg-slate-950/80 p-4 rounded-2xl border border-slate-800 shrink-0">
                  <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/20 text-amber-400">
                    <Star className="w-8 h-8 fill-amber-400" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Overall Store Rating</p>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span className="text-3xl font-black text-amber-300">{data.store.averageRating}</span>
                      <span className="text-xs text-slate-500 font-medium">({data.store.totalRatings} total reviews)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Ratings Feedback Table */}
            <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden">
              <div className="border-b border-slate-800 px-6 py-4 bg-slate-900/60 flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-400" /> Customer Ratings & Reviews Log ({data.ratings.length})
                </h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-900/80 text-[11px] font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800">
                      <th className="py-3.5 px-6">Customer Name</th>
                      <th className="py-3.5 px-6">Email Address</th>
                      <th className="py-3.5 px-6">Customer Address</th>
                      <th className="py-3.5 px-6">Submitted Rating</th>
                      <th className="py-3.5 px-6 text-right">Submission Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-xs">
                    {data.ratings.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-slate-500">
                          No users have submitted ratings for your store yet.
                        </td>
                      </tr>
                    ) : (
                      data.ratings.map((r) => (
                        <tr key={r.ratingId} className="hover:bg-slate-900/50 transition-colors">
                          <td className="py-3.5 px-6 font-semibold text-slate-100">{r.user.name}</td>
                          <td className="py-3.5 px-6 text-slate-300 font-mono text-[11px]">{r.user.email}</td>
                          <td className="py-3.5 px-6 text-slate-400 truncate max-w-[240px]" title={r.user.address}>
                            {r.user.address}
                          </td>
                          <td className="py-3.5 px-6">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 font-bold">
                              <Star className="w-3.5 h-3.5 fill-amber-400" /> {r.rating} / 5
                            </span>
                          </td>
                          <td className="py-3.5 px-6 text-right text-slate-400 text-[11px] font-mono">
                            {new Date(r.updatedAt).toLocaleDateString()} {new Date(r.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
};
