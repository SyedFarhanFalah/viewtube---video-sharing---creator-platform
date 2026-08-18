import React from 'react';
import { 
  Home, 
  Flame, 
  Tv, 
  History, 
  Clock, 
  ThumbsUp, 
  ListVideo, 
  Film, 
  User, 
  CheckCircle2, 
  Settings, 
  ShieldAlert, 
  Sparkles, 
  Compass, 
  Music2, 
  Gamepad2, 
  Code2, 
  Cpu, 
  Utensils, 
  HelpCircle,
  FolderHeart
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INITIAL_USERS } from '../data/mockData';

export const Sidebar: React.FC = () => {
  const { 
    isSidebarExpanded, 
    toggleSidebar,
    activeView, 
    setActiveView, 
    subscriptions, 
    currentUser, 
    navigateToChannel,
    navigateToPlaylist,
    playlists
  } = useApp();

  const subscribedChannels = INITIAL_USERS.filter(u => subscriptions.includes(u.id));

  // Compact sidebar for mini mode on desktop
  if (!isSidebarExpanded) {
    return (
      <aside className="hidden md:flex sticky top-14 left-0 h-[calc(100vh-3.5rem)] w-18 bg-white dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800/80 flex-col items-center py-3 gap-2 z-30 transition-all">
        <button
          onClick={() => setActiveView('home')}
          className={`w-14 py-3 rounded-xl flex flex-col items-center justify-center gap-1 transition-colors ${
            activeView === 'home' ? 'bg-zinc-100 dark:bg-zinc-800 text-red-600 dark:text-red-500 font-semibold' : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900'
          }`}
          title="Home"
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px]">Home</span>
        </button>

        <button
          onClick={() => setActiveView('shorts')}
          className={`w-14 py-3 rounded-xl flex flex-col items-center justify-center gap-1 transition-colors ${
            activeView === 'shorts' ? 'bg-zinc-100 dark:bg-zinc-800 text-red-600 dark:text-red-500 font-semibold' : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900'
          }`}
          title="Shorts"
        >
          <Film className="w-5 h-5" />
          <span className="text-[10px]">Shorts</span>
        </button>

        <button
          onClick={() => setActiveView('subscriptions')}
          className={`w-14 py-3 rounded-xl flex flex-col items-center justify-center gap-1 transition-colors ${
            activeView === 'subscriptions' ? 'bg-zinc-100 dark:bg-zinc-800 text-red-600 dark:text-red-500 font-semibold' : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900'
          }`}
          title="Subscriptions"
        >
          <Tv className="w-5 h-5" />
          <span className="text-[10px]">Subscribed</span>
        </button>

        <button
          onClick={() => setActiveView('history')}
          className={`w-14 py-3 rounded-xl flex flex-col items-center justify-center gap-1 transition-colors ${
            activeView === 'history' ? 'bg-zinc-100 dark:bg-zinc-800 text-red-600 dark:text-red-500 font-semibold' : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900'
          }`}
          title="History"
        >
          <History className="w-5 h-5" />
          <span className="text-[10px]">History</span>
        </button>

        <button
          onClick={() => setActiveView('studio')}
          className={`w-14 py-3 rounded-xl flex flex-col items-center justify-center gap-1 transition-colors ${
            activeView === 'studio' ? 'bg-zinc-100 dark:bg-zinc-800 text-red-600 dark:text-red-500 font-semibold' : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900'
          }`}
          title="Studio"
        >
          <Tv className="w-5 h-5 text-red-500" />
          <span className="text-[10px]">Studio</span>
        </button>
      </aside>
    );
  }

  // Expanded sidebar (Desktop sticky + Mobile overlay drawer)
  return (
    <>
      {/* Mobile Backdrop Overlay when expanded on small viewports */}
      <div 
        onClick={toggleSidebar}
        className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-xs z-40 transition-opacity"
      />

      <aside className="fixed md:sticky top-0 md:top-14 left-0 h-screen md:h-[calc(100vh-3.5rem)] w-64 md:w-60 bg-white dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800/80 flex flex-col py-2 overflow-y-auto z-50 md:z-30 transition-all text-sm select-none shadow-2xl md:shadow-none">
      
      {/* Section 1: Main */}
      <div className="px-3 py-1 space-y-1 border-b border-zinc-100 dark:border-zinc-800/60 pb-3">
        <button
          onClick={() => setActiveView('home')}
          className={`w-full flex items-center gap-4 px-3 py-2.5 rounded-xl transition-colors ${
            activeView === 'home' 
              ? 'bg-zinc-100 dark:bg-zinc-800 font-semibold text-zinc-900 dark:text-white' 
              : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
          }`}
        >
          <Home className={`w-5 h-5 ${activeView === 'home' ? 'text-red-600 dark:text-red-500' : ''}`} />
          <span>Home</span>
        </button>

        <button
          onClick={() => setActiveView('shorts')}
          className={`w-full flex items-center gap-4 px-3 py-2.5 rounded-xl transition-colors ${
            activeView === 'shorts' 
              ? 'bg-zinc-100 dark:bg-zinc-800 font-semibold text-zinc-900 dark:text-white' 
              : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
          }`}
        >
          <Film className={`w-5 h-5 ${activeView === 'shorts' ? 'text-red-600 dark:text-red-500' : ''}`} />
          <span>Shorts</span>
        </button>

        <button
          onClick={() => setActiveView('subscriptions')}
          className={`w-full flex items-center gap-4 px-3 py-2.5 rounded-xl transition-colors ${
            activeView === 'subscriptions' 
              ? 'bg-zinc-100 dark:bg-zinc-800 font-semibold text-zinc-900 dark:text-white' 
              : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
          }`}
        >
          <Tv className={`w-5 h-5 ${activeView === 'subscriptions' ? 'text-red-600 dark:text-red-500' : ''}`} />
          <span>Subscriptions</span>
        </button>
      </div>

      {/* Section 2: You */}
      <div className="px-3 py-3 space-y-1 border-b border-zinc-100 dark:border-zinc-800/60">
        <p className="px-3 text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">You</p>
        
        <button
          onClick={() => setActiveView('history')}
          className={`w-full flex items-center gap-4 px-3 py-2 rounded-xl transition-colors ${
            activeView === 'history' ? 'bg-zinc-100 dark:bg-zinc-800 font-semibold text-zinc-900 dark:text-white' : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
          }`}
        >
          <History className="w-5 h-5 text-zinc-500" />
          <span>History</span>
        </button>

        <button
          onClick={() => setActiveView('playlists')}
          className={`w-full flex items-center gap-4 px-3 py-2 rounded-xl transition-colors ${
            activeView === 'playlists' ? 'bg-zinc-100 dark:bg-zinc-800 font-semibold text-zinc-900 dark:text-white' : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
          }`}
        >
          <ListVideo className="w-5 h-5 text-zinc-500" />
          <span>Playlists</span>
        </button>

        <button
          onClick={() => setActiveView('watch-later')}
          className={`w-full flex items-center gap-4 px-3 py-2 rounded-xl transition-colors ${
            activeView === 'watch-later' ? 'bg-zinc-100 dark:bg-zinc-800 font-semibold text-zinc-900 dark:text-white' : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
          }`}
        >
          <Clock className="w-5 h-5 text-zinc-500" />
          <span>Watch Later</span>
        </button>

        <button
          onClick={() => setActiveView('liked')}
          className={`w-full flex items-center gap-4 px-3 py-2 rounded-xl transition-colors ${
            activeView === 'liked' ? 'bg-zinc-100 dark:bg-zinc-800 font-semibold text-zinc-900 dark:text-white' : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
          }`}
        >
          <ThumbsUp className="w-5 h-5 text-zinc-500" />
          <span>Liked Videos</span>
        </button>
      </div>

      {/* Section 3: Subscriptions */}
      <div className="px-3 py-3 space-y-1 border-b border-zinc-100 dark:border-zinc-800/60">
        <p className="px-3 text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">Subscriptions</p>
        
        {subscribedChannels.length === 0 ? (
          <p className="px-3 py-2 text-xs text-zinc-500">No channels subscribed yet</p>
        ) : (
          subscribedChannels.map(channel => (
            <button
              key={channel.id}
              onClick={() => navigateToChannel(channel.id)}
              className="w-full flex items-center gap-3 px-3 py-1.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors text-left"
            >
              <img src={channel.avatar} alt="Avatar" className="w-6 h-6 rounded-full object-cover" />
              <span className="truncate text-xs font-medium text-zinc-800 dark:text-zinc-200 flex-1">{channel.displayName}</span>
              <div className="w-1.5 h-1.5 rounded-full bg-red-600" />
            </button>
          ))
        )}
      </div>

      {/* Section 4: Management & Studio */}
      <div className="px-3 py-3 space-y-1 border-b border-zinc-100 dark:border-zinc-800/60">
        <p className="px-3 text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">Creator & Admin</p>
        
        <button
          onClick={() => setActiveView('studio')}
          className={`w-full flex items-center gap-4 px-3 py-2 rounded-xl transition-colors ${
            activeView === 'studio' ? 'bg-zinc-100 dark:bg-zinc-800 font-semibold text-zinc-900 dark:text-white' : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
          }`}
        >
          <Tv className="w-5 h-5 text-red-500" />
          <span>ViewTube Studio</span>
        </button>

        {currentUser.role === 'admin' && (
          <button
            onClick={() => setActiveView('admin')}
            className={`w-full flex items-center gap-4 px-3 py-2 rounded-xl transition-colors ${
              activeView === 'admin' ? 'bg-zinc-100 dark:bg-zinc-800 font-semibold text-zinc-900 dark:text-white' : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
            }`}
          >
            <ShieldAlert className="w-5 h-5 text-amber-500" />
            <span>Admin Control</span>
          </button>
        )}

        <button
          onClick={() => setActiveView('settings')}
          className={`w-full flex items-center gap-4 px-3 py-2 rounded-xl transition-colors ${
            activeView === 'settings' ? 'bg-zinc-100 dark:bg-zinc-800 font-semibold text-zinc-900 dark:text-white' : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
          }`}
        >
          <Settings className="w-5 h-5 text-zinc-500" />
          <span>Settings</span>
        </button>
      </div>

      {/* Footer Info */}
      <div className="px-6 py-4 text-[11px] text-zinc-400 dark:text-zinc-500 space-y-2 mt-auto">
        <p className="font-semibold">ViewTube Platform v2.5</p>
        <p>© 2026 ViewTube Inc. Built for video creators worldwide.</p>
      </div>

    </aside>
    </>
  );
};
