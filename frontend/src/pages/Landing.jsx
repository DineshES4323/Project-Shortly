import React from 'react';
import { Link } from 'react-router-dom';
import { Link2, Zap, BarChart3, ShieldCheck, ArrowRight, MousePointerClick, RefreshCw, Layers } from 'lucide-react';
import Navbar from '../components/Navbar';

export const Landing = () => {
  return (
    <div className="min-h-screen bg-slate-950 relative overflow-hidden flex flex-col">
      {/* Background glow effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] glow-purple rounded-full pointer-events-none" />
      <div className="absolute bottom-[-15%] right-[-10%] w-[55%] h-[55%] glow-blue rounded-full pointer-events-none" />

      <Navbar />

      {/* Hero Section */}
      <header className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center flex-1 flex flex-col justify-center">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full glass-panel text-slate-300 text-xs font-semibold mb-6 animate-pulse-slow">
          <Zap className="w-3.5 h-3.5 text-blue-400" />
          <span>Unlock production-grade URL redirection</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-6 leading-[1.15]">
          Shorten links.{' '}
          <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500 bg-clip-text text-transparent">
            Track analytics.
          </span>
          <br />
          Grow your digital reach.
        </h1>

        <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-400 mb-10 leading-relaxed">
          Create smart, secure, and branded short links. Monitor detailed real-time visitor insights, click tracking, and geo-analytics in a premium dashboard.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <Link
            to="/signup"
            className="w-full sm:w-auto px-8 py-4 rounded-xl text-base font-bold text-white btn-gradient flex items-center justify-center space-x-2"
          >
            <span>Get Started for Free</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href="#features"
            className="w-full sm:w-auto px-8 py-4 rounded-xl text-base font-bold text-slate-300 hover:text-white glass-panel hover:bg-white/5 transition-all flex items-center justify-center"
          >
            Explore Features
          </a>
        </div>

        {/* Floating Mockup Preview */}
        <div className="relative glass-panel rounded-2xl p-2.5 max-w-4xl mx-auto shadow-2xl border-white/10 overflow-hidden">
          <div className="rounded-xl overflow-hidden bg-slate-900 border border-white/5 p-4 md:p-6 text-left">
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
              <div className="flex items-center space-x-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <div className="w-3 h-3 rounded-full bg-green-500/80" />
              </div>
              <div className="px-3 py-1 bg-white/5 rounded-lg text-[10px] text-slate-400 font-mono">
                shortly.link/dashboard
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="p-4 bg-white/[0.02] border border-white/5 rounded-xl">
                <div className="text-xs text-slate-500 font-semibold uppercase">Total Links</div>
                <div className="text-2xl font-black text-white mt-1">1,248</div>
              </div>
              <div className="p-4 bg-white/[0.02] border border-white/5 rounded-xl">
                <div className="text-xs text-slate-500 font-semibold uppercase">Total Clicks</div>
                <div className="text-2xl font-black text-blue-400 mt-1">45,829</div>
              </div>
              <div className="p-4 bg-white/[0.02] border border-white/5 rounded-xl">
                <div className="text-xs text-slate-500 font-semibold uppercase">Conversions</div>
                <div className="text-2xl font-black text-purple-400 mt-1">98.4%</div>
              </div>
            </div>
            <div className="h-32 bg-white/[0.01] border border-white/5 rounded-xl flex items-center justify-center text-slate-500 text-xs font-mono">
              [Visual Chart Aggregations Rendered Live]
            </div>
          </div>
        </div>
      </header>

      {/* Features Section */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 border-t border-white/5 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl mb-4">
            Everything you need in a single platform
          </h2>
          <p className="max-w-2xl mx-auto text-slate-400">
            Engineered for reliability, detailed data insight, and custom vanity redirections.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="glass-panel p-8 rounded-2xl flex flex-col hover:border-white/10 transition-all duration-300">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-6">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Instant Redirection</h3>
            <p className="text-slate-400 leading-relaxed text-sm">
              Extremely fast redirects using Node.js optimized caching. No lags, routing loops, or delay screens.
            </p>
          </div>

          {/* Card 2 */}
          <div className="glass-panel p-8 rounded-2xl flex flex-col hover:border-white/10 transition-all duration-300">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-6">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Granular Analytics</h3>
            <p className="text-slate-400 leading-relaxed text-sm">
              Check daily, weekly, and monthly click aggregates. See timestamps, unique visit logs, and graphs.
            </p>
          </div>

          {/* Card 3 */}
          <div className="glass-panel p-8 rounded-2xl flex flex-col hover:border-white/10 transition-all duration-300">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-6">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Secure Token APIs</h3>
            <p className="text-slate-400 leading-relaxed text-sm">
              Protected by JWT session models, bcrypt password hashing, and API rate-limiting guardrails.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 border-t border-white/5 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl mb-4">
            100% Free - All Features Included
          </h2>
          <p className="max-w-2xl mx-auto text-slate-400">
            Enjoy full access to Shortly's production-grade tools. No subscription, no credit card required.
          </p>
        </div>

        <div className="max-w-xl mx-auto">
          {/* Premium Plan Card */}
          <div className="glass-panel p-8 rounded-3xl flex flex-col justify-between border-purple-500/20 hover:border-purple-500/40 transition-all duration-300 relative shadow-2xl shadow-purple-500/5">
            <div className="absolute top-4 right-4 px-2.5 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-[10px] text-purple-300 font-extrabold uppercase tracking-wide">
              Full Access
            </div>
            <div>
              <div className="text-lg font-bold text-purple-300 mb-2">Premium Pro Plan</div>
              <div className="text-4xl font-extrabold text-white mb-6">
                $0 <span className="text-sm font-semibold text-slate-500">/ forever</span>
              </div>
              <p className="text-slate-400 text-sm mb-6">
                Get full advanced redirection, websocket live tracking, and granular analytic charts at absolutely no cost.
              </p>
              <ul className="space-y-3 mb-8 text-sm text-slate-300">
                <li className="flex items-center space-x-2">
                  <MousePointerClick className="w-4 h-4 text-purple-400" />
                  <span>Unlimited Link Redirections</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Layers className="w-4 h-4 text-purple-400" />
                  <span>Detailed Daily/Weekly/Monthly Charts</span>
                </li>
                <li className="flex items-center space-x-2">
                  <RefreshCw className="w-4 h-4 text-purple-400" />
                  <span>Real-time WebSocket Live Clicks</span>
                </li>
              </ul>
            </div>
            <Link
              to="/signup"
              className="w-full py-3 text-center rounded-xl font-bold text-white btn-gradient"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 text-center text-slate-500 text-xs bg-slate-950">
        &copy; {new Date().getFullYear()} Shortly SaaS Inc. All rights reserved. Built with premium tech stack integrations.
      </footer>
    </div>
  );
};

export default Landing;
