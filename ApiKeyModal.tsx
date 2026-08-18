import React, { useState } from 'react';
import { X, Key, ShieldCheck, Zap, AlertTriangle, Radio, Check, Server } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchTrendingVideos } from '../services/youtubeApi';

export const ApiKeyModal: React.FC = () => {
  const { 
    isApiKeyModalOpen, 
    setIsApiKeyModalOpen, 
    youtubeApiKey, 
    setYoutubeApiKey,
    playerEngine,
    setPlayerEngine,
    activeDataSource,
    addToast 
  } = useApp();

  const [inputKey, setInputKey] = useState(youtubeApiKey);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  if (!isApiKeyModalOpen) return null;

  const handleSave = () => {
    setYoutubeApiKey(inputKey.trim());
    addToast('API Key settings saved!', 'success');
    setIsApiKeyModalOpen(false);
  };

  const handleTestKey = async () => {
    if (!inputKey.trim()) {
      setTestResult({ success: false, message: 'Please enter an API Key first.' });
      return;
    }
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetchTrendingVideos(inputKey.trim());
      if (res.source === 'youtube' && res.videos.length > 0) {
        setTestResult({
          success: true,
          message: `Success! YouTube Data API v3 verified. Returned ${res.videos.length} videos.`
        });
      } else {
        setTestResult({
          success: false,
          message: 'Key rejected or quota exceeded. The application will failover to Piped/Invidious proxy.'
        });
      }
    } catch (e) {
      setTestResult({
        success: false,
        message: 'Network error or invalid API key credentials.'
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative space-y-6 animate-in fade-in zoom-in duration-200">
        
        {/* Close Button */}
        <button 
          onClick={() => setIsApiKeyModalOpen(false)}
          className="absolute top-5 right-5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-1 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-red-600/10 dark:bg-red-500/20 text-red-600 dark:text-red-400 flex items-center justify-center font-bold">
            <Key className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white">API Key & Player Engine</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Configure YouTube v3 Data API and Adless Streaming</p>
          </div>
        </div>

        {/* Status Pill */}
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60 text-xs">
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4 text-zinc-500" />
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">Active Search & Feed Provider:</span>
          </div>
          <span className={`px-2.5 py-1 rounded-full font-bold uppercase text-[10px] tracking-wide ${
            activeDataSource === 'youtube'
              ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
              : activeDataSource === 'piped'
              ? 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
              : 'bg-indigo-500/10 text-indigo-600 border border-indigo-500/20'
          }`}>
            {activeDataSource === 'youtube' ? 'YouTube API v3' : activeDataSource === 'piped' ? 'Adless Piped Proxy' : 'Local Static Feed'}
          </span>
        </div>

        {/* Input Field */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
            YouTube Data API v3 Key
          </label>
          <div className="flex gap-2">
            <input 
              type="password"
              placeholder="AIzaSy..."
              value={inputKey}
              onChange={e => setInputKey(e.target.value)}
              className="flex-1 bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3.5 py-2 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-red-500 font-mono"
            />
            <button
              onClick={handleTestKey}
              disabled={testing}
              className="px-4 py-2 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5 disabled:opacity-50"
            >
              {testing ? 'Verifying...' : 'Test Key'}
            </button>
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Obtain a free API key from <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noreferrer" className="text-red-500 underline">Google Cloud Console</a>. If no key is provided or quota is exceeded, Piped/Invidious public failover handles queries automatically.
          </p>

          {/* Test Result Message */}
          {testResult && (
            <div className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
              testResult.success ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20'
            }`}>
              {testResult.success ? <Check className="w-4 h-4 flex-shrink-0" /> : <AlertTriangle className="w-4 h-4 flex-shrink-0" />}
              <span>{testResult.message}</span>
            </div>
          )}
        </div>

        {/* Player Engine Radio Selection */}
        <div className="space-y-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
            Default Player Engine
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            
            {/* Engine Option 1: Official YouTube Player */}
            <div 
              onClick={() => setPlayerEngine('official')}
              className={`p-3.5 rounded-2xl border cursor-pointer transition-all space-y-1.5 ${
                playerEngine === 'official' 
                  ? 'border-red-500 bg-red-500/5 ring-1 ring-red-500/30' 
                  : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-zinc-900 dark:text-white flex items-center gap-1.5">
                  <Radio className={`w-3.5 h-3.5 ${playerEngine === 'official' ? 'text-red-500' : 'text-zinc-400'}`} />
                  Official YouTube Embed
                </span>
                <ShieldCheck className="w-4 h-4 text-blue-500" />
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-tight">
                Standard YouTube embedded player (`modestbranding=1`, `rel=0`, `controls=1`).
              </p>
            </div>

            {/* Engine Option 2: Direct Adless Proxy Stream */}
            <div 
              onClick={() => setPlayerEngine('adless-proxy')}
              className={`p-3.5 rounded-2xl border cursor-pointer transition-all space-y-1.5 ${
                playerEngine === 'adless-proxy' 
                  ? 'border-red-500 bg-red-500/5 ring-1 ring-red-500/30' 
                  : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-zinc-900 dark:text-white flex items-center gap-1.5">
                  <Radio className={`w-3.5 h-3.5 ${playerEngine === 'adless-proxy' ? 'text-red-500' : 'text-zinc-400'}`} />
                  Adless Proxy Stream
                </span>
                <Zap className="w-4 h-4 text-amber-500" />
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-tight">
                Parses stream metadata directly via Piped API into custom HTML5 video player without ads or tracker scripts.
              </p>
            </div>

          </div>
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <button
            onClick={() => setIsApiKeyModalOpen(false)}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition-all shadow-md shadow-red-500/20"
          >
            Save Settings
          </button>
        </div>

      </div>
    </div>
  );
};
