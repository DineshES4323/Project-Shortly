import React from 'react';

// Spinner Loader
export const Loader = ({ size = 'md', className = '' }) => {
  const sizeClasses = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-3',
    lg: 'w-16 h-16 border-4',
  };

  return (
    <div className={`flex justify-center items-center ${className}`}>
      <div
        className={`${sizeClasses[size]} border-t-blue-500 border-r-purple-500 border-b-transparent border-l-transparent rounded-full animate-spin`}
      />
    </div>
  );
};

// Skeleton Statistics Cards
export const CardSkeleton = () => {
  return (
    <div className="glass-panel p-6 rounded-2xl relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-800/20 to-transparent animate-pulse-slow" />
      <div className="w-12 h-12 bg-slate-800/80 rounded-xl mb-4" />
      <div className="h-4 bg-slate-800/80 rounded w-1/3 mb-2" />
      <div className="h-8 bg-slate-800/80 rounded w-2/3" />
    </div>
  );
};

// Skeleton Table Loader
export const TableSkeleton = ({ rows = 5 }) => {
  return (
    <div className="w-full glass-panel rounded-2xl overflow-hidden p-6 relative">
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-800/20 to-transparent animate-pulse-slow" />
      <div className="h-8 bg-slate-800/80 rounded w-1/4 mb-6" />
      <div className="space-y-4">
        {[...Array(rows)].map((_, i) => (
          <div key={i} className="flex space-x-4">
            <div className="h-6 bg-slate-800/60 rounded w-1/4" />
            <div className="h-6 bg-slate-800/60 rounded w-2/4" />
            <div className="h-6 bg-slate-800/60 rounded w-1/12" />
            <div className="h-6 bg-slate-800/60 rounded w-1/6" />
          </div>
        ))}
      </div>
    </div>
  );
};

// Skeleton Chart Loader
export const ChartSkeleton = () => {
  return (
    <div className="w-full h-80 glass-panel rounded-2xl p-6 relative flex flex-col justify-end">
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-800/20 to-transparent animate-pulse-slow" />
      <div className="h-6 bg-slate-800/80 rounded w-1/4 mb-auto" />
      <div className="flex items-end justify-between space-x-2 h-48 mt-4">
        {[40, 60, 20, 80, 50, 70, 90, 30].map((height, i) => (
          <div
            key={i}
            style={{ height: `${height}%` }}
            className="w-full bg-slate-800/50 rounded-t-lg"
          />
        ))}
      </div>
    </div>
  );
};

export default Loader;
