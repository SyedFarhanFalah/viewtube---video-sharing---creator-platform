import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { HomeView } from './views/HomeView';
import { WatchView } from './views/WatchView';
import { ShortsView } from './views/ShortsView';
import { ChannelView } from './views/ChannelView';
import { StudioView } from './views/StudioView';
import { AdminView } from './views/AdminView';
import { PlaylistsView } from './views/PlaylistsView';
import { SubscriptionsView } from './views/SubscriptionsView';
import { HistoryView } from './views/HistoryView';
import { LikedVideosView } from './views/LikedVideosView';
import { WatchLaterView } from './views/WatchLaterView';
import { SettingsView } from './views/SettingsView';

import { ShareModal } from './components/ShareModal';
import { PlaylistModal } from './components/PlaylistModal';
import { UploadModal } from './components/UploadModal';
import { AuthModal } from './components/AuthModal';
import { ApiKeyModal } from './components/ApiKeyModal';
import { ToastContainer } from './components/ToastContainer';

const MainLayout: React.FC = () => {
  const { activeView } = useApp();

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col font-sans transition-colors">
      {/* Top Header */}
      <Header />

      {/* Main Content Area with Sidebar */}
      <div className="flex-1 flex">
        {/* Navigation Sidebar */}
        <Sidebar />

        {/* Dynamic Main View */}
        <main className="flex-1 p-3 sm:p-6 overflow-x-hidden min-w-0">
          {activeView === 'home' && <HomeView />}
          {activeView === 'watch' && <WatchView />}
          {activeView === 'shorts' && <ShortsView />}
          {activeView === 'channel' && <ChannelView />}
          {activeView === 'studio' && <StudioView />}
          {activeView === 'admin' && <AdminView />}
          {(activeView === 'playlists' || activeView === 'playlist-detail') && <PlaylistsView />}
          {activeView === 'subscriptions' && <SubscriptionsView />}
          {activeView === 'history' && <HistoryView />}
          {activeView === 'liked' && <LikedVideosView />}
          {activeView === 'watch-later' && <WatchLaterView />}
          {activeView === 'settings' && <SettingsView />}
        </main>
      </div>

      {/* Global Modals & Toast Banners */}
      <ShareModal />
      <PlaylistModal />
      <UploadModal />
      <AuthModal />
      <ApiKeyModal />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
