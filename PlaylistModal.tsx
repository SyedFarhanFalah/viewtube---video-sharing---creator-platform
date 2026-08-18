import React, { useState } from 'react';
import { X, Plus, Check, Lock, Globe } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Playlist } from '../types';

export const PlaylistModal: React.FC = () => {
  const { 
    isPlaylistModalOpen, 
    setIsPlaylistModalOpen, 
    playlistTargetVideoId, 
    playlists, 
    setPlaylists, 
    videos, 
    currentUser, 
    addToast 
  } = useApp();

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);

  if (!isPlaylistModalOpen || !playlistTargetVideoId) return null;

  const targetVideo = videos.find(v => v.id === playlistTargetVideoId);

  const toggleVideoInPlaylist = (playlist: Playlist) => {
    const exists = playlist.videoIds.includes(playlistTargetVideoId);
    let updatedVideoIds: string[];

    if (exists) {
      updatedVideoIds = playlist.videoIds.filter(id => id !== playlistTargetVideoId);
      addToast(`Removed from "${playlist.name}"`, 'info');
    } else {
      updatedVideoIds = [...playlist.videoIds, playlistTargetVideoId];
      addToast(`Added to "${playlist.name}"`, 'success');
    }

    setPlaylists(prev => prev.map(p => {
      if (p.id === playlist.id) {
        return {
          ...p,
          videoIds: updatedVideoIds,
          videosCount: updatedVideoIds.length,
          thumbnailUrl: targetVideo ? targetVideo.thumbnailUrl : p.thumbnailUrl
        };
      }
      return p;
    }));
  };

  const handleCreatePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;

    const newP: Playlist = {
      id: `playlist-${Date.now()}`,
      name: newPlaylistName.trim(),
      description: 'Custom user created playlist',
      userId: currentUser.id,
      isPrivate,
      videosCount: 1,
      videoIds: [playlistTargetVideoId],
      updatedAt: new Date().toISOString(),
      thumbnailUrl: targetVideo ? targetVideo.thumbnailUrl : 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80'
    };

    setPlaylists(prev => [newP, ...prev]);
    addToast(`Playlist "${newP.name}" created!`, 'success');
    setNewPlaylistName('');
    setShowCreateForm(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl max-w-sm w-full p-6 shadow-2xl relative">
        <button 
          onClick={() => setIsPlaylistModalOpen(false)}
          className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-1"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-4">Save to playlist</h3>

        <div className="max-h-60 overflow-y-auto space-y-2 mb-4">
          {playlists.map(playlist => {
            const isSaved = playlist.videoIds.includes(playlistTargetVideoId);
            return (
              <button
                key={playlist.id}
                onClick={() => toggleVideoInPlaylist(playlist)}
                className={`w-full flex items-center justify-between p-3 rounded-2xl border text-left transition-colors ${
                  isSaved 
                    ? 'border-red-500/50 bg-red-50/50 dark:bg-red-950/20 text-zinc-900 dark:text-white' 
                    : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                    isSaved ? 'bg-red-600 border-red-600 text-white' : 'border-zinc-400'
                  }`}>
                    {isSaved && <Check className="w-3.5 h-3.5" />}
                  </div>
                  <div>
                    <span className="font-semibold text-xs">{playlist.name}</span>
                    <p className="text-[10px] text-zinc-400">{playlist.videosCount} videos</p>
                  </div>
                </div>

                {playlist.isPrivate ? <Lock className="w-3.5 h-3.5 text-zinc-400" /> : <Globe className="w-3.5 h-3.5 text-zinc-400" />}
              </button>
            );
          })}
        </div>

        {/* Create new playlist toggle */}
        {!showCreateForm ? (
          <button
            onClick={() => setShowCreateForm(true)}
            className="w-full py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-medium text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4 text-red-600" />
            <span>Create new playlist</span>
          </button>
        ) : (
          <form onSubmit={handleCreatePlaylist} className="border-t border-zinc-200 dark:border-zinc-800 pt-3 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Playlist Name</label>
              <input 
                type="text" 
                placeholder="Enter playlist name..." 
                value={newPlaylistName}
                onChange={e => setNewPlaylistName(e.target.value)}
                className="w-full bg-zinc-100 dark:bg-zinc-800 px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                autoFocus
              />
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-600 dark:text-zinc-400">Privacy</span>
              <button
                type="button"
                onClick={() => setIsPrivate(!isPrivate)}
                className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-200 font-medium flex items-center gap-1.5"
              >
                {isPrivate ? <Lock className="w-3 h-3 text-amber-500" /> : <Globe className="w-3 h-3 text-emerald-500" />}
                <span>{isPrivate ? 'Private' : 'Public'}</span>
              </button>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="flex-1 py-2 bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-medium text-xs rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white font-medium text-xs rounded-xl"
              >
                Create
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
