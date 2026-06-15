import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Loader, { TableSkeleton } from '../components/Loader';
import api from '../api/api';
import { 
  Search, 
  ArrowUpDown, 
  ChevronLeft, 
  ChevronRight, 
  Copy, 
  Check, 
  ExternalLink, 
  BarChart3, 
  Trash2, 
  Calendar,
  Link2,
  Clock,
  Ban,
  Play
} from 'lucide-react';
import { toast } from 'react-toastify';

export const Links = () => {
  const navigate = useNavigate();
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search, Sort, Pagination states
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUrls, setTotalUrls] = useState(0);
  const [copiedCode, setCopiedCode] = useState(null);

  const fetchUrls = async () => {
    try {
      setLoading(true);
      const res = await api.get('/url/all', {
        params: {
          search,
          sortBy,
          order,
          page,
          limit: 10,
        },
      });
      setUrls(res.data.urls || []);
      setTotalPages(res.data.pages || 1);
      setTotalUrls(res.data.total || 0);
    } catch (err) {
      console.error(err);
      toast.error('Failed to retrieve links.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Debounce search input refetches
    const delayDebounceFn = setTimeout(() => {
      fetchUrls();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [search, sortBy, order, page]);

  const handleCopy = async (code) => {
    try {
      const shortUrl = `${window.location.origin.replace('5173', '5005')}/${code}`;
      await navigator.clipboard.writeText(shortUrl);
      setCopiedCode(code);
      toast.success('Link copied!');
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (err) {
      toast.error('Failed to copy link.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this link and all associated analytics data?')) {
      try {
        await api.delete(`/url/${id}`);
        toast.success('Link deleted successfully.');
        // If it was the last item on the page, go to previous page
        if (urls.length === 1 && page > 1) {
          setPage(page - 1);
        } else {
          fetchUrls();
        }
      } catch (err) {
        toast.error('Failed to delete link.');
      }
    }
  };

  const handleToggleActive = async (id, currentStatus) => {
    try {
      const res = await api.patch(`/url/${id}/toggle`);
      setUrls((prev) =>
        prev.map((u) => (u._id === id ? { ...u, isActive: res.data.isActive } : u))
      );
      toast.success(
        res.data.isActive
          ? 'Link re-activated successfully!'
          : 'Link ended/deactivated successfully!'
      );
    } catch (err) {
      toast.error('Failed to update link status.');
    }
  };

  const getShortUrl = (code) => {
    return `${window.location.origin.replace('5173', '5005')}/${code}`;
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      // Toggle order
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setOrder('desc');
    }
    setPage(1); // Reset to first page
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-white">Link Management</h1>
              <p className="text-slate-400 text-sm mt-0.5">Search, sort, view and manage all your shortened links.</p>
            </div>
            <div className="text-xs text-slate-500 font-bold bg-slate-900 border border-white/5 px-4 py-2 rounded-xl">
              {totalUrls} Total short links
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            {/* Search Input */}
            <div className="relative w-full sm:flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
              <input
                type="text"
                placeholder="Search by long url or short code..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-full bg-slate-900 border border-white/5 rounded-xl py-3 pl-11 pr-4 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all"
              />
            </div>

            {/* Sort Buttons Group */}
            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
              <button
                onClick={() => handleSort('createdAt')}
                className={`flex-1 sm:flex-none px-4 py-3 rounded-xl border text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all ${
                  sortBy === 'createdAt'
                    ? 'bg-blue-600/10 border-blue-500/25 text-blue-400'
                    : 'bg-slate-900 border-white/5 text-slate-400 hover:text-white'
                }`}
              >
                <span>Date</span>
                <ArrowUpDown className="w-3 h-3" />
              </button>

              <button
                onClick={() => handleSort('clickCount')}
                className={`flex-1 sm:flex-none px-4 py-3 rounded-xl border text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all ${
                  sortBy === 'clickCount'
                    ? 'bg-blue-600/10 border-blue-500/25 text-blue-400'
                    : 'bg-slate-900 border-white/5 text-slate-400 hover:text-white'
                }`}
              >
                <span>Clicks</span>
                <ArrowUpDown className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Table / Layout List */}
          {loading ? (
            <TableSkeleton rows={5} />
          ) : urls.length === 0 ? (
            <div className="glass-panel p-16 rounded-2xl text-center border-white/5">
              <p className="text-slate-400 text-sm">No links found matching your filters.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Desktop Table View */}
              <div className="hidden lg:block glass-panel rounded-2xl border-white/5 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 text-xs text-slate-500 font-bold uppercase tracking-wider bg-slate-900/40">
                      <th className="py-4 px-6">Destination URL</th>
                      <th className="py-4 px-6">Short Link</th>
                      <th className="py-4 px-6">Status</th>
                      <th className="py-4 px-6">Created Date</th>
                      <th className="py-4 px-6">Recent Visit</th>
                      <th className="py-4 px-6 text-center">Clicks</th>
                      <th className="py-4 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {urls.map((url) => (
                      <tr key={url._id} className="hover:bg-white/[0.01] transition-colors">
                        {/* Destination */}
                        <td className="py-4.5 px-6 max-w-sm truncate text-sm text-slate-300" title={url.originalUrl}>
                          {url.originalUrl}
                        </td>

                        {/* Short Link */}
                        <td className="py-4.5 px-6 font-mono font-bold text-sm">
                          <div className="flex items-center space-x-1.5">
                            <span className={url.isActive === false ? 'text-slate-500 line-through' : 'text-blue-400'}>/{url.shortCode}</span>
                          </div>
                        </td>

                        {/* Status */}
                        <td className="py-4.5 px-6">
                          {url.isActive === false ? (
                            <span className="text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-red-500/10 border border-red-500/20 text-red-400">
                              Ended
                            </span>
                          ) : (
                            <span className="text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                              Active
                            </span>
                          )}
                        </td>

                        {/* Created Date */}
                        <td className="py-4.5 px-6 text-slate-400 text-sm">
                          {new Date(url.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </td>

                        {/* Recent Visit */}
                        <td className="py-4.5 px-6 text-sm">
                          {url.lastVisitedAt ? (
                            <span className="text-blue-400 font-medium flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {new Date(url.lastVisitedAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          ) : (
                            <span className="text-slate-500">Never visited</span>
                          )}
                        </td>

                        {/* Clicks */}
                        <td className="py-4.5 px-6 text-center font-extrabold text-slate-200">
                          {url.clickCount}
                        </td>

                        {/* Actions */}
                        <td className="py-4.5 px-6 text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <button
                              onClick={() => handleCopy(url.shortCode)}
                              className="p-2 rounded-lg bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                              title="Copy"
                            >
                              {copiedCode === url.shortCode ? (
                                <Check className="w-4 h-4 text-emerald-400" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>
                            
                            {/* Toggle Active Status */}
                            <button
                              onClick={() => handleToggleActive(url._id, url.isActive)}
                              className={`p-2 rounded-lg border transition-all ${
                                url.isActive === false
                                  ? 'bg-emerald-600/10 text-emerald-400 hover:bg-emerald-600/20 border-emerald-500/10'
                                  : 'bg-amber-600/10 text-amber-400 hover:bg-amber-600/20 border-amber-500/10'
                              }`}
                              title={url.isActive === false ? 'Re-activate' : 'End Link'}
                            >
                              {url.isActive === false ? <Play className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                            </button>

                            <a
                              href={getShortUrl(url.shortCode)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 rounded-lg bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                              title="Visit"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                            <button
                              onClick={() => navigate(`/analytics/${url._id}`)}
                              className="p-2 rounded-lg bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 border border-blue-500/10 transition-all"
                              title="Analytics"
                            >
                              <BarChart3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(url._id)}
                              className="p-2 rounded-lg bg-red-600/10 text-red-400 hover:bg-red-600/20 border border-red-500/10 transition-all"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile List View */}
              <div className="lg:hidden space-y-4">
                {urls.map((url) => (
                  <div
                    key={url._id}
                    className="glass-panel p-5 rounded-2xl border-white/5 flex flex-col gap-3.5"
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div className="min-w-0">
                        <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider flex flex-wrap gap-2">
                          <span className="flex items-center gap-1 bg-slate-900 px-1.5 py-0.5 rounded border border-white/5">
                            <Calendar className="w-3 h-3" />
                            <span>{new Date(url.createdAt).toLocaleDateString()}</span>
                          </span>
                          {url.lastVisitedAt ? (
                            <span className="flex items-center gap-1 text-blue-400 bg-blue-500/5 px-1.5 py-0.5 rounded border border-blue-500/10">
                              <Clock className="w-3 h-3" />
                              <span>{new Date(url.lastVisitedAt).toLocaleDateString()}</span>
                            </span>
                          ) : (
                            <span className="bg-slate-900/40 px-1.5 py-0.5 rounded border border-white/5">
                              No visits yet
                            </span>
                          )}
                        </span>
                        
                        <div className="flex items-center space-x-2 mt-1.5">
                          <div className={`text-base font-bold font-mono ${url.isActive === false ? 'text-slate-500 line-through' : 'text-white'}`}>
                            /{url.shortCode}
                          </div>
                          {url.isActive === false ? (
                            <span className="text-[8px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-red-500/10 border border-red-500/20 text-red-400 leading-none">
                              Ended
                            </span>
                          ) : (
                            <span className="text-[8px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 leading-none">
                              Active
                            </span>
                          )}
                        </div>
                        
                        <p className="text-xs text-slate-400 truncate mt-1" title={url.originalUrl}>
                          {url.originalUrl}
                        </p>
                      </div>

                      <div className="bg-slate-900 border border-white/5 rounded-xl px-3 py-1.5 text-center shrink-0">
                        <div className="text-[8px] text-slate-500 font-bold uppercase">Clicks</div>
                        <div className="text-sm font-black text-blue-400">{url.clickCount}</div>
                      </div>
                    </div>

                    <div className="border-t border-white/5 pt-3.5 flex items-center justify-end space-x-2">
                      <button
                        onClick={() => handleCopy(url.shortCode)}
                        className="p-2.5 rounded-lg bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-all text-xs"
                      >
                        {copiedCode === url.shortCode ? <Check className="w-4.5 h-4.5 text-emerald-400" /> : <Copy className="w-4.5 h-4.5" />}
                      </button>
                      
                      {/* Toggle Active status */}
                      <button
                        onClick={() => handleToggleActive(url._id, url.isActive)}
                        className={`p-2.5 rounded-lg border transition-all text-xs ${
                          url.isActive === false
                            ? 'bg-emerald-600/10 text-emerald-400 hover:bg-emerald-600/20 border-emerald-500/10'
                            : 'bg-amber-600/10 text-amber-400 hover:bg-amber-600/20 border-amber-500/10'
                        }`}
                        title={url.isActive === false ? 'Re-activate' : 'End Link'}
                      >
                        {url.isActive === false ? <Play className="w-4.5 h-4.5" /> : <Ban className="w-4.5 h-4.5" />}
                      </button>

                      <a
                        href={getShortUrl(url.shortCode)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2.5 rounded-lg bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-all text-xs"
                      >
                        <ExternalLink className="w-4.5 h-4.5" />
                      </a>
                      <button
                        onClick={() => navigate(`/analytics/${url._id}`)}
                        className="p-2.5 rounded-lg bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 border border-blue-500/10 transition-all text-xs"
                      >
                        <BarChart3 className="w-4.5 h-4.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(url._id)}
                        className="p-2.5 rounded-lg bg-red-600/10 text-red-400 hover:bg-red-600/20 border border-red-500/10 transition-all text-xs"
                      >
                        <Trash2 className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-4">
                  <button
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                    className="px-4 py-2 rounded-xl bg-white/5 border border-white/5 text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-40 disabled:hover:bg-white/5 disabled:hover:text-slate-400 transition-all text-xs font-semibold flex items-center space-x-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>

                  <div className="text-xs font-bold text-slate-400">
                    Page {page} of {totalPages}
                  </div>

                  <button
                    onClick={() => setPage(page + 1)}
                    disabled={page === totalPages}
                    className="px-4 py-2 rounded-xl bg-white/5 border border-white/5 text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-40 disabled:hover:bg-white/5 disabled:hover:text-slate-400 transition-all text-xs font-semibold flex items-center space-x-1"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Links;
