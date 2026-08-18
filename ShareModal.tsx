import React, { useState } from 'react';
import { X, Copy, Check, Code, Share2, Twitter, Facebook, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ShareModal: React.FC = () => {
  const { isShareModalOpen, setIsShareModalOpen, shareTargetVideo, addToast } = useApp();
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState<'share' | 'embed'>('share');

  if (!isShareModalOpen || !shareTargetVideo) return null;

  const videoUrl = `${window.location.origin}/watch?v=${shareTargetVideo.id}`;
  const embedCode = `<iframe width="560" height="315" src="${window.location.origin}/watch?v=${shareTargetVideo.id}" title="${shareTargetVideo.title}" frameborder="0" allowfullscreen></iframe>`;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    addToast(`${label} copied to clipboard!`, 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
        <button 
          onClick={() => setIsShareModalOpen(false)}
          className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-1"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-4">Share Video</h3>

        {/* Tab switch */}
        <div className="flex border-b border-zinc-200 dark:border-zinc-800 mb-4 text-sm">
          <button
            onClick={() => setTab('share')}
            className={`pb-2 px-4 font-semibold border-b-2 transition-colors ${
              tab === 'share' ? 'border-red-600 text-red-600 dark:text-red-400' : 'border-transparent text-zinc-500 hover:text-zinc-800'
            }`}
          >
            Share Link
          </button>
          <button
            onClick={() => setTab('embed')}
            className={`pb-2 px-4 font-semibold border-b-2 transition-colors ${
              tab === 'embed' ? 'border-red-600 text-red-600 dark:text-red-400' : 'border-transparent text-zinc-500 hover:text-zinc-800'
            }`}
          >
            Embed Code
          </button>
        </div>

        {tab === 'share' ? (
          <div>
            {/* Social Icons */}
            <div className="grid grid-cols-4 gap-3 mb-5">
              <button 
                onClick={() => copyToClipboard(videoUrl, 'Link')}
                className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-zinc-100 dark:bg-zinc-800 hover:bg-red-50 dark:hover:bg-red-950/30 text-zinc-700 dark:text-zinc-200 hover:text-red-600 transition-colors"
              >
                <Share2 className="w-6 h-6" />
                <span className="text-[11px] font-medium">Direct</span>
              </button>
              <button 
                onClick={() => addToast('Opening Twitter share...', 'info')}
                className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-sky-50 dark:bg-sky-950/30 text-sky-600 transition-colors"
              >
                <Twitter className="w-6 h-6" />
                <span className="text-[11px] font-medium">X / Twitter</span>
              </button>
              <button 
                onClick={() => addToast('Opening Facebook share...', 'info')}
                className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/30 text-blue-600 transition-colors"
              >
                <Facebook className="w-6 h-6" />
                <span className="text-[11px] font-medium">Facebook</span>
              </button>
              <button 
                onClick={() => addToast('Opening Telegram share...', 'info')}
                className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 transition-colors"
              >
                <Send className="w-6 h-6" />
                <span className="text-[11px] font-medium">Telegram</span>
              </button>
            </div>

            {/* Input URL Copy */}
            <div className="flex items-center gap-2 bg-zinc-100 dark:bg-zinc-800 p-2 rounded-2xl border border-zinc-200 dark:border-zinc-700">
              <input 
                type="text" 
                readOnly 
                value={videoUrl} 
                className="w-full bg-transparent text-xs font-mono px-2 text-zinc-800 dark:text-zinc-200 focus:outline-none"
              />
              <button
                onClick={() => copyToClipboard(videoUrl, 'URL')}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded-xl flex items-center gap-1.5 transition-colors"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div>
            <textarea 
              readOnly 
              rows={4} 
              value={embedCode} 
              className="w-full bg-zinc-100 dark:bg-zinc-800 p-3 rounded-2xl border border-zinc-200 dark:border-zinc-700 text-xs font-mono text-zinc-800 dark:text-zinc-200 focus:outline-none mb-3"
            />
            <button
              onClick={() => copyToClipboard(embedCode, 'Embed code')}
              className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium text-xs rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <Code className="w-4 h-4" />
              <span>Copy Embed HTML</span>
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
