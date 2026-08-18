import React, { useState, useRef, useEffect } from 'react';
import { 
  Menu, 
  Search, 
  Mic, 
  Video as VideoIcon, 
  Bell, 
  User as UserIcon, 
  Moon, 
  Sun, 
  Settings, 
  LogOut, 
  ShieldAlert, 
  Sparkles, 
  CheckCircle2, 
  X,
  Play,
  Tv,
  Plus,
  Key,
  Zap,
  ShieldCheck
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INITIAL_USERS } from '../data/mockData';
import { fetchSearchSuggestions } from '../services/youtubeApi';

export const Header: React.FC = () => {
  const { 
    toggleSidebar, 
    searchQuery, 
    setSearchQuery, 
    currentUser, 
    setCurrentUser,
    activeView,
    setActiveView, 
    setIsUploadModalOpen, 
    setIsAuthModalOpen,
    setIsApiKeyModalOpen,
    fetchLiveData,
    playerEngine,
    activeDataSource,
    notifications,
    setNotifications,
    addToast,
    navigateToChannel,
    videos
  } = useApp();

  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [voiceListening, setVoiceListening] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchSuggestions, setSearchSuggestions] = useState<string[]>([]);
  
  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Search autocomplete suggestions
  useEffect(() => {
    let active = true;
    if (searchQuery.trim().length > 0) {
      const query = searchQuery.toLowerCase();
      const matched = new Set<string>();
      
      // Local match
      videos.forEach(v => {
        if (v.title.toLowerCase().includes(query)) matched.add(v.title);
        if (v.category.toLowerCase().includes(query)) matched.add(v.category);
        v.tags.forEach(t => {
          if (t.toLowerCase().includes(query)) matched.add(t);
        });
      });

      // Also try live search suggestions endpoint
      fetchSearchSuggestions(searchQuery).then(liveSuggs => {
        if (!active) return;
        liveSuggs.forEach(s => matched.add(s));
        setSearchSuggestions(Array.from(matched).slice(0, 7));
      }).catch(() => {
        if (active) setSearchSuggestions(Array.from(matched).slice(0, 7));
      });
    } else {
      setSearchSuggestions([]);
    }
    return () => { active = false; };
  }, [searchQuery, videos]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearchFocused(false);
    setActiveView('home');
    fetchLiveData(searchQuery);
    addToast(`Searching YouTube for "${searchQuery}"`, 'info');
  };

  const handleVoiceSearch = () => {
    setShowVoiceModal(true);
    setVoiceListening(true);
    setTimeout(() => {
      setSearchQuery('React 19 web application');
      setVoiceListening(false);
      addToast('Voice recognized: "React 19 web application"', 'success');
      setTimeout(() => {
        setShowVoiceModal(false);
        setActiveView('home');
      }, 1000);
    }, 2000);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    addToast('All notifications marked as read', 'info');
  };

  const toggleTheme = () => {
    const updated = !currentUser.darkTheme;
    setCurrentUser(prev => ({ ...prev, darkTheme: updated }));
    addToast(`Switched to ${updated ? 'Dark' : 'Light'} Mode`, 'info');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-zinc-950/95 backdrop-blur border-b border-zinc-200 dark:border-zinc-800 transition-colors">
      {/* Full width mobile search overlay bar */}
      {showMobileSearch ? (
        <div className="flex items-center justify-between h-14 px-3 gap-2 bg-white dark:bg-zinc-950">
          <button
            onClick={() => setShowMobileSearch(false)}
            className="p-2 rounded-full text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="w-5 h-5" />
          </button>
          <form onSubmit={(e) => { handleSearchSubmit(e); setShowMobileSearch(false); }} className="flex-1 flex items-center">
            <input
              type="text"
              autoFocus
              placeholder="Search videos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full py-1.5 px-3 bg-zinc-100 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white rounded-full focus:outline-none border border-zinc-300 dark:border-zinc-700"
            />
            <button type="submit" className="p-2 text-zinc-600 dark:text-zinc-300">
              <Search className="w-5 h-5" />
            </button>
          </form>
        </div>
      ) : (
      <div className="flex items-center justify-between h-14 px-3 sm:px-4 gap-2">
        
        {/* Left: Hamburger & Brand Logo */}
        <div className="flex items-center gap-3">
          <button 
            id="sidebar-toggle-btn"
            onClick={toggleSidebar}
            className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 transition-colors"
            title="Toggle Menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button 
            id="app-logo-btn"
            onClick={() => { setActiveView('home'); setSearchQuery(''); }}
            className="flex items-center gap-2 group cursor-pointer focus:outline-none"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-red-600 via-rose-600 to-pink-500 flex items-center justify-center text-white shadow-md shadow-red-500/20 group-hover:scale-105 transition-transform">
              <Play className="w-4 h-4 fill-current ml-0.5" />
            </div>
            <div className="flex flex-col text-left">
              <span className="font-bold text-lg leading-none tracking-tight text-zinc-900 dark:text-white">
                View<span className="text-red-600 dark:text-red-500">Tube</span>
              </span>
              <span className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400 tracking-wider uppercase">
                Studio
              </span>
            </div>
          </button>
        </div>

        {/* Center: Search Bar & Voice Input */}
        <div ref={searchRef} className="relative flex-1 max-w-2xl mx-2 hidden sm:flex items-center justify-center">
          <form onSubmit={handleSearchSubmit} className="flex items-center w-full max-w-xl">
            <div className={`relative flex items-center w-full rounded-l-full border transition-all ${
              isSearchFocused 
                ? 'border-red-500 ring-1 ring-red-500/30 bg-white dark:bg-zinc-900' 
                : 'border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/80 hover:border-zinc-400'
            }`}>
              <div className="pl-4 pr-2 text-zinc-400">
                <Search className="w-4 h-4" />
              </div>
              <input 
                id="search-input"
                type="text"
                placeholder="Search videos, channels, topics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                className="w-full py-2 pr-3 bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-500 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="p-1 mr-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              id="search-submit-btn"
              type="submit"
              className="px-5 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 border border-l-0 border-zinc-300 dark:border-zinc-700 rounded-r-full text-zinc-700 dark:text-zinc-200 transition-colors"
              title="Search"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Voice Search Mic Button */}
          <button
            id="voice-search-btn"
            onClick={handleVoiceSearch}
            className="ml-2 p-2.5 rounded-full bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 transition-colors"
            title="Search with voice"
          >
            <Mic className="w-4 h-4" />
          </button>

          {/* Search Autocomplete Suggestions Popup */}
          {isSearchFocused && searchSuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-12 mt-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl py-2 z-50">
              {searchSuggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setSearchQuery(suggestion);
                    setIsSearchFocused(false);
                    setActiveView('home');
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 text-left text-sm text-zinc-800 dark:text-zinc-200"
                >
                  <Search className="w-3.5 h-3.5 text-zinc-400" />
                  <span>{suggestion}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Actions & User Avatar */}
        <div className="flex items-center gap-1.5 sm:gap-2">

          {/* Mobile Search Icon Button */}
          <button
            onClick={() => setShowMobileSearch(true)}
            className="p-2 sm:hidden rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 transition-colors"
            title="Search"
          >
            <Search className="w-5 h-5" />
          </button>

          {/* API & Engine Settings Button */}
          <button
            id="api-key-modal-btn"
            onClick={() => setIsApiKeyModalOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 font-semibold text-xs border border-zinc-200 dark:border-zinc-700 transition-all"
            title="Configure YouTube Data API v3 & Player Engine"
          >
            <Key className="w-3.5 h-3.5 text-red-500" />
            <span className="hidden md:inline">
              {playerEngine === 'adless-proxy' ? 'Adless Proxy' : 'YouTube API'}
            </span>
          </button>

          {/* Create / Upload Video Button */}
          <button
            id="create-video-btn"
            onClick={() => setIsUploadModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-600 hover:bg-red-700 text-white font-medium text-xs sm:text-sm shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Create</span>
          </button>

          {/* Notifications Bell */}
          <div ref={notifRef} className="relative">
            <button
              id="notifications-btn"
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 transition-colors"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Dropdown */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl py-2 z-50 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-100 dark:border-zinc-800">
                  <h3 className="font-semibold text-sm text-zinc-900 dark:text-white">Notifications</h3>
                  {unreadCount > 0 && (
                    <button 
                      onClick={markAllNotificationsRead}
                      className="text-xs text-red-600 dark:text-red-400 hover:underline font-medium"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800/50">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-zinc-500 text-xs">
                      No notifications yet
                    </div>
                  ) : (
                    notifications.map(n => (
                      <div 
                        key={n.id}
                        onClick={() => {
                          if (n.link) {
                            const match = n.link.match(/v=([^&]+)/);
                            if (match) {
                              useApp().navigateToWatch(match[1]);
                            }
                          }
                          setShowNotifications(false);
                        }}
                        className={`p-3.5 flex gap-3 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 cursor-pointer transition-colors ${
                          !n.read ? 'bg-red-50/40 dark:bg-red-950/10' : ''
                        }`}
                      >
                        <img 
                          src={n.senderAvatar || currentUser.avatar} 
                          alt="Avatar" 
                          className="w-9 h-9 rounded-full object-cover flex-shrink-0 mt-0.5"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-zinc-900 dark:text-white line-clamp-1">{n.title}</p>
                          <p className="text-xs text-zinc-600 dark:text-zinc-300 line-clamp-2 mt-0.5">{n.message}</p>
                          <span className="text-[10px] text-zinc-400 mt-1 block">
                            {new Date(n.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        {!n.read && (
                          <div className="w-2 h-2 rounded-full bg-red-600 flex-shrink-0 self-center" />
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Avatar Dropdown */}
          <div ref={userMenuRef} className="relative">
            <button
              id="user-menu-btn"
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="p-1 rounded-full focus:outline-none ring-2 ring-transparent hover:ring-red-500 transition-all"
            >
              <img 
                src={currentUser.avatar} 
                alt={currentUser.displayName} 
                className="w-8 h-8 rounded-full object-cover"
              />
            </button>

            {/* Profile Dropdown Menu */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl py-2 z-50 text-sm">
                
                {/* User Header Info */}
                <div className="px-4 py-3 border-b border-zinc-100 dark:border-zinc-800 flex items-center gap-3">
                  <img src={currentUser.avatar} alt="Avatar" className="w-10 h-10 rounded-full object-cover" />
                  <div className="overflow-hidden">
                    <div className="flex items-center gap-1">
                      <p className="font-semibold text-zinc-900 dark:text-white truncate">{currentUser.displayName}</p>
                      {currentUser.isVerified && <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />}
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">{currentUser.handle}</p>
                  </div>
                </div>

                {/* Navigation Options */}
                <div className="py-1">
                  <button
                    onClick={() => {
                      navigateToChannel(currentUser.id);
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200"
                  >
                    <UserIcon className="w-4 h-4 text-zinc-500" />
                    <span>Your Channel</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveView('studio');
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200"
                  >
                    <Tv className="w-4 h-4 text-red-500" />
                    <span>ViewTube Studio</span>
                  </button>

                  {currentUser.role === 'admin' && (
                    <button
                      onClick={() => {
                        setActiveView('admin');
                        setShowUserMenu(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 font-medium"
                    >
                      <ShieldAlert className="w-4 h-4 text-amber-500" />
                      <span>Admin Control Panel</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setActiveView('settings');
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200"
                  >
                    <Settings className="w-4 h-4 text-zinc-500" />
                    <span>Settings</span>
                  </button>

                  <button
                    onClick={toggleTheme}
                    className="w-full flex items-center justify-between px-4 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200"
                  >
                    <div className="flex items-center gap-3">
                      {currentUser.darkTheme ? (
                        <Sun className="w-4 h-4 text-amber-400" />
                      ) : (
                        <Moon className="w-4 h-4 text-indigo-500" />
                      )}
                      <span>Appearance: {currentUser.darkTheme ? 'Dark' : 'Light'}</span>
                    </div>
                  </button>
                </div>

                {/* Account Switching Demo Profiles */}
                <div className="border-t border-zinc-100 dark:border-zinc-800 pt-2 mt-1">
                  <p className="px-4 text-[10px] uppercase tracking-wider font-semibold text-zinc-400 mb-1">Switch Demo Profile</p>
                  {INITIAL_USERS.map(user => (
                    <button
                      key={user.id}
                      onClick={() => {
                        setCurrentUser(user);
                        addToast(`Switched account to ${user.displayName}`, 'success');
                        setShowUserMenu(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-4 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs text-left ${
                        currentUser.id === user.id ? 'bg-red-50 dark:bg-red-950/20 font-semibold text-red-600 dark:text-red-400' : 'text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      <img src={user.avatar} alt="Avatar" className="w-5 h-5 rounded-full object-cover" />
                      <span className="truncate">{user.displayName}</span>
                      <span className="text-[10px] text-zinc-400 ml-auto capitalize">({user.role})</span>
                    </button>
                  ))}
                </div>

                <div className="border-t border-zinc-100 dark:border-zinc-800 pt-1 mt-2">
                  <button
                    onClick={() => {
                      setIsAuthModalOpen(true);
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-red-600 dark:text-red-400 font-medium"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign In / Register</span>
                  </button>
                </div>

              </div>
            )}
          </div>

        </div>

      </div>
      )}

      {/* Voice Search Simulation Modal */}
      {showVoiceModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl relative">
            <button 
              onClick={() => setShowVoiceModal(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            >
              <X className="w-5 h-5" />
            </button>
            <div className={`w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center ${
              voiceListening ? 'bg-red-600/10 text-red-600 animate-pulse ring-8 ring-red-500/20' : 'bg-green-600/10 text-green-600'
            }`}>
              <Mic className="w-10 h-10" />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-1">
              {voiceListening ? 'Listening...' : 'Search Audio Recognized'}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {voiceListening ? 'Speak your video or channel query now' : searchQuery}
            </p>
          </div>
        </div>
      )}
    </header>
  );
};
