import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { StarRating } from '../components/StarRating';
import axiosInstance from '../api/axiosInstance';
import { Search, Store, Star, MapPin, ArrowUpDown, CheckCircle2, AlertCircle } from 'lucide-react';

export const NormalUserDashboard = () => {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('asc');
  const [loading, setLoading] = useState(true);
  const [ratingMessage, setRatingMessage] = useState(null);

  useEffect(() => {
    fetchStores();
  }, [search, sortBy, order]);

  const fetchStores = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/stores', {
        params: { search, sortBy, order }
      });
      setStores(res.data);
    } catch (err) {
      console.error('Failed to fetch stores:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRatingSubmit = async (storeId, ratingValue) => {
    try {
      const res = await axiosInstance.post(`/stores/${storeId}/rate`, {
        rating: ratingValue
      });

      // Update local state instantly for smooth responsive UI feedback
      setStores(prevStores =>
        prevStores.map(s => {
          if (s.id === storeId) {
            return {
              ...s,
              userSubmittedRating: ratingValue,
              overallRating: res.data.overallRating,
              totalRatings: res.data.totalRatings
            };
          }
          return s;
        })
      );

      setRatingMessage({
        storeId,
        text: `Submitted ${ratingValue}-star rating successfully!`,
        type: 'success'
      });

      setTimeout(() => setRatingMessage(null), 3000);
    } catch (err) {
      setRatingMessage({
        storeId,
        text: err.response?.data?.message || 'Failed to submit rating.',
        type: 'error'
      });
      setTimeout(() => setRatingMessage(null), 3000);
    }
  };

  const toggleSort = (field) => {
    if (sortBy === field) {
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setOrder('asc');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-16">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Registered Stores Directory</h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Search stores by Name & Address, view community ratings, and share your personal feedback
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <input
              type="text"
              placeholder="Search by Store Name or Address..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          </div>
        </div>

        {/* Store Directory Cards & Table Container */}
        <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden">
          <div className="border-b border-slate-800 px-6 py-4 bg-slate-900/60 flex justify-between items-center flex-wrap gap-4">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-2">
              <Store className="w-4 h-4 text-indigo-400" /> Showing {stores.length} Stores
            </span>

            {/* Sorting controls */}
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="hidden sm:inline font-medium">Sort by:</span>
              <button
                onClick={() => toggleSort('name')}
                className={`px-3 py-1 rounded-lg border text-xs font-medium transition-colors ${
                  sortBy === 'name' ? 'bg-indigo-600/30 border-indigo-500 text-indigo-300' : 'border-slate-800 hover:bg-slate-900 text-slate-400'
                }`}
              >
                Name {sortBy === 'name' && (order === 'asc' ? '↑' : '↓')}
              </button>
              <button
                onClick={() => toggleSort('rating')}
                className={`px-3 py-1 rounded-lg border text-xs font-medium transition-colors ${
                  sortBy === 'rating' ? 'bg-indigo-600/30 border-indigo-500 text-indigo-300' : 'border-slate-800 hover:bg-slate-900 text-slate-400'
                }`}
              >
                Overall Rating {sortBy === 'rating' && (order === 'asc' ? '↑' : '↓')}
              </button>
              <button
                onClick={() => toggleSort('userRating')}
                className={`px-3 py-1 rounded-lg border text-xs font-medium transition-colors ${
                  sortBy === 'userRating' ? 'bg-indigo-600/30 border-indigo-500 text-indigo-300' : 'border-slate-800 hover:bg-slate-900 text-slate-400'
                }`}
              >
                My Rating {sortBy === 'userRating' && (order === 'asc' ? '↑' : '↓')}
              </button>
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              <div className="col-span-full py-12 text-center text-slate-500 animate-pulse">
                Loading stores directory...
              </div>
            ) : stores.length === 0 ? (
              <div className="col-span-full py-12 text-center text-slate-500">
                No stores found matching your search query.
              </div>
            ) : (
              stores.map((s) => (
                <div key={s.id} className="glass-card rounded-2xl p-5 border border-slate-800/80 flex flex-col justify-between hover:border-indigo-500/40 transition-all">
                  <div>
                    {/* Store Title & Email */}
                    <div className="flex justify-between items-start gap-2 mb-3">
                      <div>
                        <h3 className="text-base font-bold text-slate-100 line-clamp-1" title={s.name}>
                          {s.name}
                        </h3>
                        <p className="text-xs text-slate-400 font-mono mt-0.5">{s.email}</p>
                      </div>
                      <div className="px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 font-bold text-xs flex items-center gap-1 shrink-0">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span>{s.overallRating}</span>
                      </div>
                    </div>

                    {/* Address */}
                    <div className="flex items-start gap-2 text-xs text-slate-400 mb-4 bg-slate-950/60 p-2.5 rounded-xl border border-slate-900">
                      <MapPin className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{s.address}</span>
                    </div>
                  </div>

                  {/* Rating Submission / Modification Box */}
                  <div className="pt-4 border-t border-slate-800/80">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[11px] font-semibold text-slate-300">
                        {s.userSubmittedRating ? 'Your Rating (Click star to modify):' : 'Submit Your Rating:'}
                      </span>
                      {s.userSubmittedRating && (
                        <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-800/50">
                          Rated: {s.userSubmittedRating} / 5
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between bg-slate-950/80 p-3 rounded-xl border border-slate-800">
                      <StarRating
                        currentRating={s.userSubmittedRating || 0}
                        onRatingSubmit={(val) => handleRatingSubmit(s.id, val)}
                        size="w-6 h-6"
                      />
                    </div>

                    {/* Flash Toast Notification per Store Card */}
                    {ratingMessage && ratingMessage.storeId === s.id && (
                      <div
                        className={`mt-2 p-2 rounded-lg text-[11px] font-medium flex items-center gap-1.5 animate-fadeIn ${
                          ratingMessage.type === 'success'
                            ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                        }`}
                      >
                        {ratingMessage.type === 'success' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                        ) : (
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-400" />
                        )}
                        <span>{ratingMessage.text}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
