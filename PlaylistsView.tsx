import React from 'react';
import { ListVideo, Play, Lock, Globe, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { VideoCard } from '../components/VideoCard';

export const PlaylistsView: React.FC = () => {
  const { 
    playlists, 
    setPlaylists, 
    videos, 
    activeView, 
    selectedPlaylistId, 
    navigateToPlaylist, 
    navigateToWatch,
    addToast 
  } = useApp();

  // If in playlist detail mode
  if (activeView === 'playlist-detail' && selectedPlaylistId) {
    const playlist = playlists.find(p => p.id === selectedPlaylistId);
    if (!playlist) return <div className="p-8 text-center text-zinc-500">Playlist not found</div>;

    const playlistVideos = videos.filter(v => playlist.videoIds.includes(v.id));

    const handleDeletePlaylist = () => {
      if (confirm(`Delete playlist "${playlist.name}"?`)) {
        setPlaylists(prev => prev.filter(p => p.id !== playlist.id));
        addToast('Playlist deleted', 'info');
      }
    };

    return (
      <div className="space-y-6 pb-12">
        <div className="flex flex-col sm:flex-row gap-6 p-6 rounded-3xl bg-zinc-100 dark:bg-zinc-800/80">
          <div className="w-full sm:w-64 aspect-video rounded-2xl overflow-hidden bg-black flex-shrink-0 relative">
            <img src={playlist.thumbnailUrl} alt="Thumbnail" className="w-full h-full object-cover" />
            <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-0.5 rounded font-bold">
              {playlist.videosCount} videos
            </span>
          </div>

          <div className="flex-1 space-y-3">
            <div className="flex items-center justify-between">
              <h1 className="font-extrabold text-2xl text-zinc-900 dark:text-white">{playlist.name}</h1>
              <button onClick={handleDeletePlaylist} className="p-2 text-red-600 hover:bg-red-50 rounded-full">
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-zinc-500">{playlist.description}</p>
            
            {playlistVideos.length > 0 && (
              <button 
                onClick={() => navigateToWatch(playlistVideos[0].id)}
                className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-full flex items-center gap-2 shadow-lg shadow-red-500/20"
              >
                <Play className="w-4 h-4 fill-current ml-0.5" />
                <span>Play All</span>
              </button>
            )}
          </div>
        </div>

        <h3 className="font-bold text-base text-zinc-900 dark:text-white">Playlist Videos</h3>
        <div className="space-y-3">
          {playlistVideos.map(v => (
            <VideoCard key={v.id} video={v} layout="horizontal" />
          ))}
        </div>
      </div>
    );
  }

  // Playlists Overview
  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center gap-2">
        <ListVideo className="w-6 h-6 text-red-600" />
        <h1 className="font-extrabold text-2xl text-zinc-900 dark:text-white">Your Playlists</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {playlists.map(playlist => (
          <div 
            key={playlist.id} 
            onClick={() => navigateToPlaylist(playlist.id)}
            className="p-4 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-md hover:shadow-xl transition-all cursor-pointer group space-y-3"
          >
            <div className="w-full aspect-video rounded-2xl overflow-hidden bg-black relative">
              <img src={playlist.thumbnailUrl} alt="Thumbnail" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
              <span className="absolute bottom-2 right-2 bg-black/80 text-white text-[11px] px-2 py-0.5 rounded font-bold">
                {playlist.videosCount} videos
              </span>
            </div>

            <div>
              <h3 className="font-bold text-sm text-zinc-900 dark:text-white group-hover:text-red-600 transition-colors">
                {playlist.name}
              </h3>
              <p className="text-xs text-zinc-500 line-clamp-1 mt-0.5">{playlist.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
