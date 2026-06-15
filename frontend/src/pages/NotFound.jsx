import React from 'react';
import { Link } from 'react-router-dom';
import { Link2, AlertTriangle, ArrowLeft } from 'lucide-react';

export const NotFound = () => {
  return (
    <div className="min-h-screen bg-slate-950 relative overflow-hidden flex flex-col justify-center items-center px-4">
      {/* Background glow effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] glow-purple rounded-full pointer-events-none" />

      <div className="max-w-md w-full text-center relative z-10 space-y-8">
        {/* Brand Link Logo */}
        <div className="inline-flex items-center space-x-2 text-white font-extrabold text-2xl tracking-tight mb-2">
          <div className="w-10 h-10 rounded-xl btn-gradient flex items-center justify-center shadow-lg shadow-purple-500/20">
            <Link2 className="w-5.5 h-5.5 text-white transform -rotate-45" />
          </div>
          <span>Shortly</span>
        </div>

        {/* Card Box */}
        <div className="glass-panel p-8 sm:p-10 rounded-3xl shadow-xl border-white/5 space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mx-auto">
            <AlertTriangle className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-4xl font-black text-white">404</h1>
            <h2 className="text-xl font-bold text-slate-200">Page Not Found</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              The page you are looking for doesn't exist, was deleted, or you don't have permission to access it.
            </p>
          </div>

          <Link
            to="/"
            className="w-full py-3.5 px-4 rounded-xl text-sm font-bold text-white btn-gradient flex items-center justify-center space-x-2 transition-all shadow-lg shadow-purple-500/10"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go Back Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
