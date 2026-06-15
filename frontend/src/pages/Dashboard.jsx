import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import useAuth from '../hooks/useAuth';
import api from '../api/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Loader, { CardSkeleton, TableSkeleton } from '../components/Loader';
import { 
  Link2, 
  BarChart3, 
  ExternalLink, 
  Copy, 
  Check, 
  TrendingUp, 
  Plus, 
  Search, 
  MousePointerClick, 
  Calendar, 
  Trash2,
  Bell,
  ArrowRight,
  Clock,
  Ban,
  Play
} from 'lucide-react';
import { toast } from 'react-toastify';

export const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [urls, setUrls] = useState([]);

  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedCode, setCopiedCode] = useState(null);

  // Recalculate stats cards whenever urls list updates
  const stats = React.useMemo(() => {
    if (urls.length === 0) {
      return {
        totalLinks: 0,
        totalClicks: 0,
        mostClicked: null,
        lastCreated: null,
      };
    }

    const totalClicks = urls.reduce((acc, curr) => acc + curr.clickCount, 0);
    const mostClicked = [...urls].sort((a, b) => b.clickCount - a.clickCount)[0];
    const lastCreated = [...urls].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];

    return {
      totalLinks: urls.length,
      totalClicks,
      mostClicked: mostClicked.clickCount > 0 ? mostClicked : null,
      lastCreated,
    };
  }, [urls]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await api.get('/url/all?limit=5'); // Fetch recent 5 URLs for preview
        setUrls(res.data.urls || []);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Set up WebSocket connections for real-time click updates
  useEffect(() => {
    if (!user?._id) return;

    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5005';
    const socket = io(socketUrl, {
      transports: ['websocket', 'polling'],
    });

    // Join room named with user id
    socket.emit('join', user._id);

    // Listen to URL clicked events
    socket.on('url-clicked', (data) => {
      // Show dynamic notification toast
      toast.info(
        <div className="flex items-center space-x-2">
          <Bell className="w-4 h-4 text-blue-400 shrink-0" />
          <span>
            Link clicked! <span className="font-mono text-purple-400">{data.url.shortCode}</span> was visited.
          </span>
        </div>,
        { icon: false }
      );

      // Increment click count dynamically in urls state
      setUrls((prevUrls) =>
        prevUrls.map((item) =>
          item._id === data.url._id ? { ...item, clickCount: data.url.clickCount } : item
        )
      );
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);



  const handleCopy = async (code) => {
    try {
      const shortUrl = `${window.location.origin.replace('5173', '5005')}/${code}`;
      await navigator.clipboard.writeText(shortUrl);
      setCopiedCode(code);
      toast.success('Link copied to clipboard!');
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (err) {
      toast.error('Failed to copy link.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this link? all analytics data will be lost.')) {
      try {
        await api.delete(`/url/${id}`);
        setUrls((prev) => prev.filter((u) => u._id !== id));
        toast.success('Link deleted successfully.');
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

  const filteredUrls = urls.filter((url) =>
    url.originalUrl.toLowerCase().includes(searchTerm.toLowerCase()) ||
    url.shortCode.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 space-y-8 max-w-7xl mx-auto w-full">
          {/* Header Row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                Welcome back, {user?.name || 'User'}
              </h1>
              <p className="text-slate-400 text-sm mt-1">
                Here's a summary of your URL shortening stats and activities.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to="/create"
                className="px-5 py-3 rounded-xl text-sm font-bold text-white btn-gradient flex items-center justify-center space-x-2 shadow-lg shadow-purple-500/10 hover:-translate-y-0.5 transition-all"
              >
                <Plus className="w-4.5 h-4.5" />
                <span>Create New Link</span>
              </Link>
            </div>
          </div>

          {/* Statistics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {loading ? (
              <>
                <CardSkeleton />
                <CardSkeleton />
                <CardSkeleton />
                <CardSkeleton />
              </>
            ) : (
              <>
                {/* Total Links */}
                <div className="glass-panel p-6 rounded-2xl border-white/5 relative overflow-hidden flex flex-col justify-between h-40">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total Links</span>
                      <h3 className="text-3xl font-black text-white mt-1.5">{urls.length}</h3>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                      <Link2 className="w-5 h-5 transform -rotate-45" />
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 font-medium">Short urls created</div>
                </div>

                {/* Total Clicks */}
                <div className="glass-panel p-6 rounded-2xl border-white/5 relative overflow-hidden flex flex-col justify-between h-40">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total Clicks</span>
                      <h3 className="text-3xl font-black text-blue-400 mt-1.5">{stats.totalClicks}</h3>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                      <MousePointerClick className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-xs text-emerald-400 font-medium flex items-center space-x-1">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Real-time tracking active</span>
                  </div>
                </div>

                {/* Most Clicked */}
                <div className="glass-panel p-6 rounded-2xl border-white/5 relative overflow-hidden flex flex-col justify-between h-40">
                  <div className="flex justify-between items-start">
                    <div className="min-w-0 flex-1">
                      <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Top Performing</span>
                      <h3 className="text-lg font-bold text-white mt-1.5 truncate">
                        {stats.mostClicked ? stats.mostClicked.shortCode : 'None'}
                      </h3>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                      <BarChart3 className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-xs text-slate-400 truncate">
                    {stats.mostClicked ? `${stats.mostClicked.clickCount} total clicks` : 'No clicks registered'}
                  </div>
                </div>

                {/* Last Created */}
                <div className="glass-panel p-6 rounded-2xl border-white/5 relative overflow-hidden flex flex-col justify-between h-40">
                  <div className="flex justify-between items-start">
                    <div className="min-w-0 flex-1">
                      <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Last Created</span>
                      <h3 className="text-lg font-bold text-purple-400 mt-1.5 truncate">
                        {stats.lastCreated ? stats.lastCreated.shortCode : 'None'}
                      </h3>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                      <Calendar className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-xs text-slate-400 truncate">
                    {stats.lastCreated ? new Date(stats.lastCreated.createdAt).toLocaleDateString() : 'No links created'}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Quick Actions & Recent links table */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Table Area (left columns) */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-white">Recent Short Links</h2>
                <Link to="/links" className="text-sm font-bold text-blue-400 hover:text-blue-300 hover:underline">
                  Manage All
                </Link>
              </div>

              {/* Search links */}
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search recent links..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-900 border border-white/5 rounded-xl py-3 pl-11 pr-4 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all"
                />
              </div>

              {loading ? (
                <TableSkeleton rows={3} />
              ) : filteredUrls.length === 0 ? (
                <div className="glass-panel p-12 rounded-2xl text-center border-white/5">
                  <p className="text-slate-400 text-sm">No links found. Create your first shortened URL link!</p>
                  <Link
                    to="/create"
                    className="inline-flex items-center space-x-2 text-sm text-blue-400 hover:text-blue-300 font-bold mt-4"
                  >
                    <span>Create link now</span>
                    <Plus className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredUrls.map((url) => (
                    <div
                      key={url._id}
                      className="glass-panel p-4 rounded-xl border-white/5 flex items-center justify-between gap-4 hover:border-white/10 transition-all"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-1.5">
                          <span className="text-[9px] text-slate-500 font-semibold uppercase bg-slate-900 px-1.5 py-0.5 rounded border border-white/5">
                            Created: {new Date(url.createdAt).toLocaleDateString()}
                          </span>
                          {url.lastVisitedAt ? (
                            <span className="text-[9px] text-blue-400 font-semibold uppercase bg-blue-500/5 px-1.5 py-0.5 rounded border border-blue-500/10 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Recent Visit: {new Date(url.lastVisitedAt).toLocaleString()}
                            </span>
                          ) : (
                            <span className="text-[9px] text-slate-500 font-semibold uppercase bg-slate-900/40 px-1.5 py-0.5 rounded border border-white/5">
                              No visits yet
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-2">
                          <a
                            href={getShortUrl(url.shortCode)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`font-bold hover:text-blue-400 transition-colors text-sm truncate block ${
                              url.isActive === false ? 'text-slate-500 line-through' : 'text-white'
                            }`}
                          >
                            {window.location.host}/{url.shortCode}
                          </a>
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

                      <div className="flex items-center space-x-3 shrink-0">
                        {/* Clicks count badge */}
                        <div className="text-center bg-slate-950/80 px-2.5 py-1 rounded-lg border border-white/5 min-w-[50px]">
                          <div className="text-[8px] text-slate-500 uppercase font-bold">Clicks</div>
                          <div className="text-xs font-bold text-white">{url.clickCount}</div>
                        </div>

                        {/* Quick actions buttons */}
                        <div className="flex items-center space-x-1.5">
                          <button
                            onClick={() => handleCopy(url.shortCode)}
                            className="p-2 rounded-lg bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                            title="Copy link"
                          >
                            {copiedCode === url.shortCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                          
                          {/* Toggle Active Status */}
                          <button
                            onClick={() => handleToggleActive(url._id, url.isActive)}
                            className={`p-2 rounded-lg border transition-all ${
                              url.isActive === false
                                ? 'bg-emerald-600/10 text-emerald-400 hover:bg-emerald-600/20 border-emerald-500/10'
                                : 'bg-amber-600/10 text-amber-400 hover:bg-amber-600/20 border-amber-500/10'
                            }`}
                            title={url.isActive === false ? 'Re-activate Link' : 'End Link'}
                          >
                            {url.isActive === false ? <Play className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
                          </button>

                          <Link
                            to={`/analytics/${url._id}`}
                            className="p-2 rounded-lg bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 border border-blue-500/10 transition-all"
                            title="View Analytics"
                          >
                            <BarChart3 className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            onClick={() => handleDelete(url._id)}
                            className="p-2 rounded-lg bg-red-600/10 text-red-400 hover:bg-red-600/20 border border-red-500/10 transition-all"
                            title="Delete link"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Actions (right column) */}
            <div className="space-y-6">
              <h2 className="text-lg font-extrabold text-white">Quick Actions</h2>
              <div className="glass-panel p-6 rounded-2xl border-white/5 space-y-4">
                <Link
                  to="/create"
                  className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 hover:bg-white/[0.04] transition-all group"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
                      <Plus className="w-4 h-4" />
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-semibold text-white">Shorten new link</div>
                      <div className="text-xs text-slate-500">Paste long URLs to shrink</div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-600 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  to="/links"
                  className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 hover:bg-white/[0.04] transition-all group"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400">
                      <Link2 className="w-4 h-4 transform -rotate-45" />
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-semibold text-white">View link manager</div>
                      <div className="text-xs text-slate-500">Search, sort, & paginated list</div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-600 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

              {/* Profile Details Container */}
              <div className="glass-panel p-6 rounded-2xl border-white/5 flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-white font-extrabold text-lg shadow-lg">
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-white">{user?.name}</h4>
                  <p className="text-xs text-slate-500">{user?.email}</p>
                  <div className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-[9px] text-purple-400 font-bold uppercase mt-1">
                    Premium Pro Tier
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
