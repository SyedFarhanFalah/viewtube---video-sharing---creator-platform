import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Video, User, Comment, Playlist, Notification, CommunityPost } from '../types';
import { INITIAL_USERS, INITIAL_VIDEOS, INITIAL_PLAYLISTS, INITIAL_NOTIFICATIONS, INITIAL_COMMUNITY_POSTS } from '../data/mockData';
import { fetchTrendingVideos, searchVideosApi, getStoredApiKey, onQuotaExceeded } from '../services/youtubeApi';

export type ActiveView = 
  | 'home' 
  | 'watch' 
  | 'shorts' 
  | 'channel' 
  | 'subscriptions' 
  | 'history' 
  | 'playlists' 
  | 'playlist-detail' 
  | 'liked' 
  | 'watch-later' 
  | 'studio' 
  | 'admin' 
  | 'settings';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  message: string;
}

interface AppContextType {
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  selectedVideoId: string | null;
  setSelectedVideoId: (id: string | null) => void;
  selectedChannelId: string | null;
  setSelectedChannelId: (id: string | null) => void;
  selectedPlaylistId: string | null;
  setSelectedPlaylistId: (id: string | null) => void;
  
  currentUser: User;
  setCurrentUser: React.Dispatch<React.SetStateAction<User>>;
  
  videos: Video[];
  setVideos: React.Dispatch<React.SetStateAction<Video[]>>;
  
  categories: string[];
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  
  playlists: Playlist[];
  setPlaylists: React.Dispatch<React.SetStateAction<Playlist[]>>;
  
  notifications: Notification[];
  setNotifications: React.Dispatch<React.SetStateAction<Notification[]>>;
  
  subscriptions: string[];
  toggleSubscription: (channelId: string) => void;
  
  likedVideos: string[];
  toggleLikeVideo: (videoId: string) => void;
  
  watchLaterVideos: string[];
  toggleWatchLater: (videoId: string) => void;
  
  watchHistory: { videoId: string; watchedAt: string }[];
  clearWatchHistory: () => void;
  
  // Modals
  isUploadModalOpen: boolean;
  setIsUploadModalOpen: (open: boolean) => void;
  
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  
  isShareModalOpen: boolean;
  setIsShareModalOpen: (open: boolean) => void;
  shareTargetVideo: Video | null;
  openShareModal: (video: Video) => void;
  
  isPlaylistModalOpen: boolean;
  setIsPlaylistModalOpen: (open: boolean) => void;
  playlistTargetVideoId: string | null;
  openPlaylistModal: (videoId: string) => void;

  // Sidebar
  isSidebarExpanded: boolean;
  toggleSidebar: () => void;

  // YouTube API & Player Engine
  youtubeApiKey: string;
  setYoutubeApiKey: (key: string) => void;
  playerEngine: 'official' | 'adless-proxy';
  setPlayerEngine: (engine: 'official' | 'adless-proxy') => void;
  apiQuotaExceeded: boolean;
  setApiQuotaExceeded: (val: boolean) => void;
  isApiKeyModalOpen: boolean;
  setIsApiKeyModalOpen: (open: boolean) => void;
  activeDataSource: 'youtube' | 'piped' | 'mock';
  setActiveDataSource: (source: 'youtube' | 'piped' | 'mock') => void;
  isLoadingLiveData: boolean;
  fetchLiveData: (query?: string) => Promise<void>;

  // Toasts
  toasts: ToastMessage[];
  addToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  removeToast: (id: string) => void;

  // Helper functions
  navigateToWatch: (videoId: string) => void;
  navigateToChannel: (channelId: string) => void;
  navigateToPlaylist: (playlistId: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>('vid-1');
  const [selectedChannelId, setSelectedChannelId] = useState<string | null>('user-codecraft');
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>('playlist-1');

  const [currentUser, setCurrentUser] = useState<User>(INITIAL_USERS[0]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>(INITIAL_PLAYLISTS);
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [subscriptions, setSubscriptions] = useState<string[]>(['user-codecraft', 'user-techvision', 'user-soundwave']);
  const [likedVideos, setLikedVideos] = useState<string[]>(['vid-1', 'vid-3', 'short-1']);
  const [watchLaterVideos, setWatchLaterVideos] = useState<string[]>(['vid-2', 'vid-5']);
  const [watchHistory, setWatchHistory] = useState<{ videoId: string; watchedAt: string }[]>([
    { videoId: 'vid-1', watchedAt: new Date().toISOString() },
    { videoId: 'vid-4', watchedAt: new Date(Date.now() - 86400000).toISOString() }
  ]);

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareTargetVideo, setShareTargetVideo] = useState<Video | null>(null);
  
  const [isPlaylistModalOpen, setIsPlaylistModalOpen] = useState(false);
  const [playlistTargetVideoId, setPlaylistTargetVideoId] = useState<string | null>(null);

  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // YouTube API & Player Engine State
  const [youtubeApiKey, setYoutubeApiKeyState] = useState<string>(() => getStoredApiKey());
  const [playerEngine, setPlayerEngineState] = useState<'official' | 'adless-proxy'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('yt_player_engine');
      if (saved === 'official' || saved === 'adless-proxy') return saved;
    }
    return 'official';
  });
  const [apiQuotaExceeded, setApiQuotaExceeded] = useState<boolean>(false);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState<boolean>(false);
  const [activeDataSource, setActiveDataSource] = useState<'youtube' | 'piped' | 'mock'>('mock');
  const [isLoadingLiveData, setIsLoadingLiveData] = useState<boolean>(false);

  const setYoutubeApiKey = (key: string) => {
    setYoutubeApiKeyState(key);
    if (typeof window !== 'undefined') {
      localStorage.setItem('yt_api_key', key);
    }
  };

  const setPlayerEngine = (engine: 'official' | 'adless-proxy') => {
    setPlayerEngineState(engine);
    if (typeof window !== 'undefined') {
      localStorage.setItem('yt_player_engine', engine);
    }
  };

  const addToast = useCallback((message: string, type: 'success' | 'info' | 'warning' | 'error' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  }, []);

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Listen for YouTube API 403 quota exceeded interceptor events
  useEffect(() => {
    const cleanup = onQuotaExceeded(() => {
      setApiQuotaExceeded(true);
      setActiveDataSource('piped');
      addToast('YouTube API 403 Quota exceeded / Restriction. Switched failover to Piped/Invidious proxy search.', 'warning');
    });
    return cleanup;
  }, [addToast]);

  const fetchLiveData = useCallback(async (query?: string) => {
    setIsLoadingLiveData(true);
    try {
      if (query && query.trim()) {
        const result = await searchVideosApi(query, youtubeApiKey);
        setVideos(prev => {
          const userCreated = prev.filter(v => v.id.startsWith('vid-user') || v.id.startsWith('uploaded-'));
          return [...result.videos, ...userCreated];
        });
        if (result.videos.length > 0) {
          setActiveDataSource(result.source);
          setSelectedVideoId(result.videos[0].id);
        }
      } else {
        const result = await fetchTrendingVideos(youtubeApiKey);
        setVideos(prev => {
          const userCreated = prev.filter(v => v.id.startsWith('vid-user') || v.id.startsWith('uploaded-'));
          return result.videos.length > 0 ? [...result.videos, ...userCreated] : prev;
        });
        if (result.videos.length > 0) {
          setActiveDataSource(result.source);
          setSelectedVideoId(prev => prev && result.videos.some(v => v.id === prev) ? prev : result.videos[0].id);
        }
      }
    } catch (err) {
      console.warn('Error fetching live data:', err);
    } finally {
      setIsLoadingLiveData(false);
    }
  }, [youtubeApiKey]);

  // Initial live data fetch on mount
  useEffect(() => {
    fetchLiveData();
  }, [fetchLiveData]);

  // Apply Dark Theme class to body
  useEffect(() => {
    if (currentUser.darkTheme) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [currentUser.darkTheme]);

  const toggleSidebar = () => {
    setIsSidebarExpanded(prev => !prev);
  };

  const toggleSubscription = (channelId: string) => {
    setSubscriptions(prev => {
      const exists = prev.includes(channelId);
      if (exists) {
        addToast('Unsubscribed from channel', 'info');
        return prev.filter(id => id !== channelId);
      } else {
        addToast('Subscribed to channel!', 'success');
        return [...prev, channelId];
      }
    });
  };

  const toggleLikeVideo = (videoId: string) => {
    setLikedVideos(prev => {
      const isLiked = prev.includes(videoId);
      setVideos(vList => vList.map(v => {
        if (v.id === videoId) {
          return {
            ...v,
            likesCount: isLiked ? Math.max(0, v.likesCount - 1) : v.likesCount + 1
          };
        }
        return v;
      }));

      if (isLiked) {
        addToast('Removed from Liked Videos', 'info');
        return prev.filter(id => id !== videoId);
      } else {
        addToast('Added to Liked Videos', 'success');
        return [...prev, videoId];
      }
    });
  };

  const toggleWatchLater = (videoId: string) => {
    setWatchLaterVideos(prev => {
      const isSaved = prev.includes(videoId);
      if (isSaved) {
        addToast('Removed from Watch Later', 'info');
        return prev.filter(id => id !== videoId);
      } else {
        addToast('Saved to Watch Later', 'success');
        return [...prev, videoId];
      }
    });
  };

  const clearWatchHistory = () => {
    setWatchHistory([]);
    addToast('Watch history cleared', 'info');
  };

  const navigateToWatch = (videoId: string) => {
    setSelectedVideoId(videoId);
    setActiveView('watch');

    // Record in history
    setWatchHistory(prev => [
      { videoId, watchedAt: new Date().toISOString() },
      ...prev.filter(item => item.videoId !== videoId)
    ]);

    // Increment view count in state
    setVideos(vList => vList.map(v => v.id === videoId ? { ...v, views: v.views + 1 } : v));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToChannel = (channelId: string) => {
    setSelectedChannelId(channelId);
    setActiveView('channel');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToPlaylist = (playlistId: string) => {
    setSelectedPlaylistId(playlistId);
    setActiveView('playlist-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openShareModal = (video: Video) => {
    setShareTargetVideo(video);
    setIsShareModalOpen(true);
  };

  const openPlaylistModal = (videoId: string) => {
    setPlaylistTargetVideoId(videoId);
    setIsPlaylistModalOpen(true);
  };

  return (
    <AppContext.Provider value={{
      activeView,
      setActiveView,
      selectedVideoId,
      setSelectedVideoId,
      selectedChannelId,
      setSelectedChannelId,
      selectedPlaylistId,
      setSelectedPlaylistId,
      currentUser,
      setCurrentUser,
      videos,
      setVideos,
      categories: ['All', 'Coding', 'Tech', 'Gaming', 'Music', 'AI', 'Shorts', 'Podcasts', 'Cooking', 'Nature'],
      selectedCategory,
      setSelectedCategory,
      searchQuery,
      setSearchQuery,
      playlists,
      setPlaylists,
      notifications,
      setNotifications,
      subscriptions,
      toggleSubscription,
      likedVideos,
      toggleLikeVideo,
      watchLaterVideos,
      toggleWatchLater,
      watchHistory,
      clearWatchHistory,
      isUploadModalOpen,
      setIsUploadModalOpen,
      isAuthModalOpen,
      setIsAuthModalOpen,
      isShareModalOpen,
      setIsShareModalOpen,
      shareTargetVideo,
      openShareModal,
      isPlaylistModalOpen,
      setIsPlaylistModalOpen,
      playlistTargetVideoId,
      openPlaylistModal,
      isSidebarExpanded,
      toggleSidebar,
      youtubeApiKey,
      setYoutubeApiKey,
      playerEngine,
      setPlayerEngine,
      apiQuotaExceeded,
      setApiQuotaExceeded,
      isApiKeyModalOpen,
      setIsApiKeyModalOpen,
      activeDataSource,
      setActiveDataSource,
      isLoadingLiveData,
      fetchLiveData,
      toasts,
      addToast,
      removeToast,
      navigateToWatch,
      navigateToChannel,
      navigateToPlaylist,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
