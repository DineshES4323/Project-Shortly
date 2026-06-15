import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Loader from '../components/Loader';
import api from '../api/api';
import { Link2, Sparkles, Copy, Check, ExternalLink, BarChart3, AlertTriangle, ArrowLeft } from 'lucide-react';
import { toast } from 'react-toastify';

export const CreateLink = () => {
  const navigate = useNavigate();
  const [originalUrl, setOriginalUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdUrl, setCreatedUrl] = useState(null);
  const [copied, setCopied] = useState(false);

  const validateUrl = (urlStr) => {
    if (!urlStr) return 'URL is required';
    try {
      const parsed = new URL(urlStr);
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        return 'Please enter a valid URL (starting with http:// or https://)';
      }
      return '';
    } catch (err) {
      return 'Please enter a valid URL';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCreatedUrl(null);

    const validationError = validateUrl(originalUrl);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.post('/url/create', { originalUrl });
      setCreatedUrl(res.data);
      setOriginalUrl('');
      toast.success('Short URL generated successfully!');
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to shorten URL. Please try again.';
      toast.error(message);
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getShortUrl = (code) => {
    return `${window.location.origin.replace('5173', '5005')}/${code}`;
  };

  const handleCopy = async () => {
    if (!createdUrl) return;
    try {
      await navigator.clipboard.writeText(getShortUrl(createdUrl.shortCode));
      setCopied(true);
      toast.success('Copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Failed to copy link.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 max-w-4xl mx-auto w-full space-y-8">
          {/* Header */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-white">Create New Short Link</h1>
              <p className="text-slate-400 text-sm">Shorten long destination links into tidy, trackable URLs.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8">
            {/* Input Form Panel */}
            <div className="glass-panel p-6 sm:p-8 rounded-2xl border-white/5 shadow-xl relative overflow-hidden">
              <div className="absolute top-[-20%] right-[-20%] w-[40%] h-[40%] glow-purple rounded-full pointer-events-none" />

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Destination URL
                  </label>
                  <div className="relative">
                    <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 transform -rotate-45" />
                    <input
                      type="text"
                      value={originalUrl}
                      onChange={(e) => {
                        setOriginalUrl(e.target.value);
                        if (error) setError('');
                      }}
                      className={`w-full bg-slate-900/60 border ${
                        error ? 'border-red-500/50 focus:border-red-500' : 'border-white/5 focus:border-blue-500'
                      } rounded-xl py-3.5 pl-12 pr-4 text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500/20 transition-all`}
                      placeholder="Paste a long URL (e.g. https://www.youtube.com/watch?v=dQw4w9WgXcQ)"
                      disabled={isSubmitting}
                    />
                  </div>
                  {error && (
                    <p className="text-xs text-red-400 mt-2 flex items-center gap-1.5 font-medium">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{error}</span>
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl text-sm font-bold text-white btn-gradient flex items-center justify-center space-x-2 min-h-[48px]"
                >
                  {isSubmitting ? (
                    <Loader size="sm" />
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Shorten Link</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Success Preview Result Panel */}
            {createdUrl && (
              <div className="glass-panel p-6 sm:p-8 rounded-2xl border-emerald-500/10 bg-gradient-to-br from-slate-900/40 via-emerald-950/[0.04] to-slate-900/40 shadow-xl space-y-6 animate-pulse-slow">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <Check className="w-4 h-4" />
                  </div>
                  <h3 className="text-lg font-bold text-white">Your link is ready!</h3>
                </div>

                <div className="p-4 bg-slate-950/80 border border-white/5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <span className="text-[10px] text-emerald-400 uppercase font-extrabold tracking-wider">Short URL</span>
                    <div className="text-lg font-bold text-white truncate font-mono">
                      {window.location.host}/{createdUrl.shortCode}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    {/* Copy */}
                    <button
                      onClick={handleCopy}
                      className={`px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all flex items-center space-x-1.5 ${
                        copied
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                          : 'bg-white/5 border-white/5 text-slate-300 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>

                    {/* Open */}
                    <a
                      href={getShortUrl(createdUrl.shortCode)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/5 text-slate-300 hover:text-white hover:bg-white/10 transition-all text-sm font-semibold flex items-center space-x-1.5"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Visit</span>
                    </a>

                    {/* Analytics */}
                    <button
                      onClick={() => navigate(`/analytics/${createdUrl._id}`)}
                      className="px-4 py-2.5 rounded-xl bg-blue-600/10 border border-blue-500/20 text-blue-400 hover:bg-blue-600/20 transition-all text-sm font-semibold flex items-center space-x-1.5"
                    >
                      <BarChart3 className="w-4 h-4" />
                      <span>Analytics</span>
                    </button>
                  </div>
                </div>

                <div className="text-xs text-slate-500 leading-normal">
                  Original Destination: <span className="text-slate-400 break-all">{createdUrl.originalUrl}</span>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default CreateLink;
