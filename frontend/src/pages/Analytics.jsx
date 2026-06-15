import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import useAuth from '../hooks/useAuth';
import api from '../api/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Loader, { ChartSkeleton, TableSkeleton } from '../components/Loader';
import AnalyticsChart from '../components/AnalyticsChart';
import { 
  ArrowLeft, 
  MousePointerClick, 
  Clock, 
  Calendar,
  Link2, 
  ExternalLink,
  RefreshCw,
  TrendingUp
} from 'lucide-react';
import { toast } from 'react-toastify';

export const Analytics = () => {
  const { urlId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [activeTab, setActiveTab] = useState('daily'); // 'daily', 'weekly', 'monthly'

  useEffect(() => {
    let active = true;

    const fetchAnalytics = async () => {
      try {
        const res = await api.get(`/analytics/${urlId}`);
        if (active) {
          setAnalyticsData(res.data);
          setLoading(false);
        }
      } catch (err) {
        if (active) {
          console.error(err);
          toast.error('Failed to load URL analytics.');
          navigate('/dashboard');
        }
      }
    };

    // Set loading state in a microtask to avoid synchronous state updates in effect commit phase
    Promise.resolve().then(() => {
      if (active) {
        setLoading(true);
      }
    });

    fetchAnalytics();

    return () => {
      active = false;
    };
  }, [urlId, navigate]);

  // Real-time WebSocket click tracking specifically for this URL
  useEffect(() => {
    if (!user?._id || !analyticsData?.url) return;

    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5005';
    const socket = io(socketUrl, {
      transports: ['websocket', 'polling'],
    });

    socket.emit('join', user._id);

    // Listen to real-time clicks
    socket.on('url-clicked', (data) => {
      // Only process if it matches the current URL ID
      if (data.url._id === urlId) {
        toast.info('Live click registered for this URL!', { autoClose: 2000 });
        
        // Dynamically insert click into analytics state
        setAnalyticsData((prev) => {
          if (!prev) return prev;

          // 1. Increment total click count
          const updatedUrl = { ...prev.url, clickCount: data.url.clickCount };

          // 2. Add visit to recent visits list
          const updatedVisits = [data.visit, ...prev.recentVisits].slice(0, 20);

          // 3. Update chart counts (Daily, Weekly, Monthly)
          const ts = new Date(data.visit.timestamp);
          const updatedAnalytics = { ...prev.analytics };

          // Daily chart update
          const dailyLabel = ts.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          updatedAnalytics.daily = updatedAnalytics.daily.map((item) =>
            item.label === dailyLabel ? { ...item, count: item.count + 1 } : item
          );

          // Weekly chart update
          const startOfWeek = new Date(ts);
          startOfWeek.setDate(ts.getDate() - ts.getDay());
          const weeklyLabel = `Wk of ${startOfWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
          updatedAnalytics.weekly = updatedAnalytics.weekly.map((item) =>
            item.label === weeklyLabel ? { ...item, count: item.count + 1 } : item
          );

          // Monthly chart update
          const monthlyLabel = ts.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
          updatedAnalytics.monthly = updatedAnalytics.monthly.map((item) =>
            item.label === monthlyLabel ? { ...item, count: item.count + 1 } : item
          );

          return {
            ...prev,
            url: updatedUrl,
            recentVisits: updatedVisits,
            analytics: updatedAnalytics,
            totalClicks: data.url.clickCount,
          };
        });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [user, analyticsData?.url, urlId]);

  const getShortUrl = (code) => {
    return `${window.location.origin.replace('5173', '5005')}/${code}`;
  };

  const getChartData = () => {
    if (!analyticsData) return [];
    return analyticsData.analytics[activeTab] || [];
  };

  const getLastVisitedTime = () => {
    if (!analyticsData?.recentVisits || analyticsData.recentVisits.length === 0) {
      return 'Never visited';
    }
    const lastVisit = analyticsData.recentVisits[0].timestamp;
    return new Date(lastVisit).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full space-y-8">
          {/* Header Row */}
          <div className="flex items-center space-x-3.5">
            <button
              onClick={() => navigate('/links')}
              className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-all"
            >
              <ArrowLeft className="w-4.5 h-4.5" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-white">Link Analytics</h1>
              {analyticsData?.url && (
                <p className="text-slate-400 text-sm mt-0.5 truncate max-w-xl">
                  Stats details for:{' '}
                  <span className="font-mono text-purple-400">{analyticsData.url.shortCode}</span>
                </p>
              )}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-6">
                <ChartSkeleton />
                <TableSkeleton rows={4} />
              </div>
              <div className="space-y-6">
                <TableSkeleton rows={3} />
              </div>
            </div>
          ) : !analyticsData ? (
            <div className="text-slate-400 text-center">No data found.</div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Chart & History (Left Section) */}
              <div className="lg:col-span-2 space-y-8">
                {/* Visual Chart Card */}
                <div className="glass-panel p-6 rounded-2xl border-white/5 shadow-xl space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-base font-extrabold text-white">Click Analytics</h3>
                      <p className="text-slate-500 text-xs mt-0.5">Aggregated visual overview of link redirects.</p>
                    </div>

                    {/* Chart Tabs toggle */}
                    <div className="flex bg-slate-900 border border-white/5 p-1 rounded-xl shrink-0">
                      {['daily', 'weekly', 'monthly'].map((tab) => (
                        <button
                          key={tab}
                          onClick={() => setActiveTab(tab)}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                            activeTab === tab
                              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10'
                              : 'text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Chart rendering */}
                  <div className="h-80">
                    <AnalyticsChart
                      data={getChartData()}
                      type={activeTab === 'monthly' ? 'bar' : 'line'}
                    />
                  </div>
                </div>

                {/* Visit History Log Table */}
                <div className="glass-panel p-6 rounded-2xl border-white/5 shadow-xl space-y-4">
                  <h3 className="text-base font-extrabold text-white">Recent Clicks Log</h3>
                  
                  {analyticsData.recentVisits.length === 0 ? (
                    <p className="text-slate-500 text-xs py-4">No visits registered yet for this URL.</p>
                  ) : (
                    <div className="overflow-hidden border border-white/5 rounded-xl">
                      <table className="w-full text-left text-sm border-collapse">
                        <thead>
                          <tr className="bg-slate-900/40 text-[10px] text-slate-500 font-extrabold uppercase tracking-wider border-b border-white/5">
                            <th className="py-3 px-4">Visit ID</th>
                            <th className="py-3 px-4">Timestamp / Time Recoded</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {analyticsData.recentVisits.map((visit, index) => (
                            <tr key={visit._id} className="hover:bg-white/[0.01] transition-colors">
                              <td className="py-3 px-4 font-mono text-xs text-slate-500">
                                Visit {analyticsData.recentVisits.length - index}
                              </td>
                              <td className="py-3 px-4 text-slate-300">
                                {new Date(visit.timestamp).toLocaleString('en-US', {
                                  weekday: 'short',
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                  second: '2-digit',
                                })}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              {/* URL Metrics Panel (Right Section) */}
              <div className="space-y-6">
                <h3 className="text-base font-extrabold text-white">Link Details</h3>

                {/* Statistics panel */}
                <div className="glass-panel p-6 rounded-2xl border-white/5 space-y-5">
                  {/* Click Badge */}
                  <div className="flex items-center space-x-3.5">
                    <div className="w-11 h-11 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                      <MousePointerClick className="w-5.5 h-5.5" />
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Total Clicks</div>
                      <div className="text-2xl font-black text-white">{analyticsData.totalClicks}</div>
                    </div>
                  </div>

                  {/* Last Visited Badge */}
                  <div className="flex items-center space-x-3.5">
                    <div className="w-11 h-11 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                      <Clock className="w-5.5 h-5.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Last Click Time</div>
                      <div className="text-sm font-semibold text-slate-200 truncate">{getLastVisitedTime()}</div>
                    </div>
                  </div>

                  {/* Redirection active badge */}
                  <div className="p-3.5 bg-slate-900/60 border border-white/5 rounded-xl flex items-center space-x-2">
                    <TrendingUp className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="text-[11px] text-slate-400 font-medium">Real-time charts sync active via WebSocket</span>
                  </div>
                </div>

                {/* URL summary info */}
                <div className="glass-panel p-6 rounded-2xl border-white/5 space-y-4">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Short URL</span>
                    <a
                      href={getShortUrl(analyticsData.url.shortCode)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-base font-bold text-blue-400 hover:underline flex items-center gap-1.5 mt-1 font-mono"
                    >
                      <span>{window.location.host}/{analyticsData.url.shortCode}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <div className="border-t border-white/5 pt-4">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1.5">Original URL</span>
                    <a
                      href={analyticsData.url.originalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-slate-300 hover:text-white break-all flex items-start gap-1"
                    >
                      <Link2 className="w-3.5 h-3.5 text-slate-500 shrink-0 transform -rotate-45 mt-0.5" />
                      <span>{analyticsData.url.originalUrl}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Analytics;
