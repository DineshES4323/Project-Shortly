import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Check, ExternalLink, BarChart3, Trash2, Calendar, Link2 } from 'lucide-react';
import { toast } from 'react-toastify';

export const UrlCard = ({ url, onDelete }) => {
  const [copied, setCopied] = useState(false);

  const getShortUrl = (code) => {
    return `${window.location.origin.replace('5173', '5005')}/${code}`;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getShortUrl(url.shortCode));
      setCopied(true);
      toast.success('Link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Failed to copy link.');
    }
  };

  const formatDate = (dateStr) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString('en-US', options);
  };

  return (
    <div className="glass-panel glass-panel-hover rounded-2xl p-5 md:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div className="flex-1 min-w-0">
        <div className="flex items-center space-x-2 mb-2">
          <Calendar className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-xs text-slate-500 font-medium">{formatDate(url.createdAt)}</span>
        </div>

        {/* Shortened URL */}
        <div className="flex items-center space-x-2.5 mb-2">
          <Link2 className="w-5 h-5 text-blue-400 shrink-0 transform -rotate-45" />
          <a
            href={getShortUrl(url.shortCode)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-lg font-bold text-white hover:text-blue-400 transition-colors truncate"
          >
            {window.location.host}/{url.shortCode}
          </a>
        </div>

        {/* Original long URL */}
        <p className="text-sm text-slate-400 truncate max-w-xl pr-2" title={url.originalUrl}>
          {url.originalUrl}
        </p>
      </div>

      {/* Metrics & Actions */}
      <div className="flex items-center justify-between md:justify-end gap-3.5 w-full md:w-auto pt-4 md:pt-0 border-t md:border-t-0 border-white/5">
        {/* Click Badge */}
        <div className="text-center md:text-right px-4 py-2 bg-slate-900/60 border border-white/5 rounded-xl">
          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Clicks</div>
          <div className="text-lg font-extrabold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            {url.clickCount}
          </div>
        </div>

        {/* Actions Button Group */}
        <div className="flex items-center space-x-2">
          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className={`p-2.5 rounded-xl border transition-all ${
              copied
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                : 'bg-white/5 border-white/5 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
            title="Copy Short Link"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </button>

          {/* Visit Link */}
          <a
            href={getShortUrl(url.shortCode)}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-all"
            title="Open Short Link"
          >
            <ExternalLink className="w-4 h-4" />
          </a>

          {/* Analytics Route */}
          <Link
            to={`/analytics/${url._id}`}
            className="p-2.5 rounded-xl bg-blue-600/10 border border-blue-500/20 text-blue-400 hover:bg-blue-600/20 transition-all"
            title="View Analytics"
          >
            <BarChart3 className="w-4 h-4" />
          </Link>

          {/* Delete Button */}
          <button
            onClick={() => onDelete(url._id)}
            className="p-2.5 rounded-xl bg-red-600/10 border border-red-500/20 text-red-400 hover:bg-red-600/20 transition-all"
            title="Delete Short Link"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default UrlCard;
