import React, { useState } from 'react';
import { 
  Tv, 
  Eye, 
  Clock, 
  Users, 
  DollarSign, 
  Plus, 
  Edit3, 
  Trash2, 
  MoreVertical, 
  Globe, 
  Lock, 
  BarChart2, 
  TrendingUp, 
  Check 
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Video } from '../types';

export const StudioView: React.FC = () => {
  const { 
    currentUser, 
    videos, 
    setVideos, 
    setIsUploadModalOpen, 
    addToast 
  } = useApp();

  const [editingVideo, setEditingVideo] = useState<Video | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editVisibility, setEditVisibility] = useState<'public' | 'private' | 'unlisted'>('public');

  const myVideos = videos.filter(v => v.channelId === currentUser.id);

  const totalViews = myVideos.reduce((sum, v) => sum + v.views, 0);
  const totalWatchHours = Math.round(totalViews * 0.12);
  const estimatedRevenue = (totalViews * 0.0035).toFixed(2);

  const handleStartEdit = (v: Video) => {
    setEditingVideo(v);
    setEditTitle(v.title);
    setEditDesc(v.description);
    setEditVisibility(v.visibility);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVideo) return;

    setVideos(prev => prev.map(v => {
      if (v.id === editingVideo.id) {
        return {
          ...v,
          title: editTitle,
          description: editDesc,
          visibility: editVisibility
        };
      }
      return v;
    }));

    addToast('Video details updated in Studio', 'success');
    setEditingVideo(null);
  };

  const handleDeleteVideo = (videoId: string) => {
    if (confirm('Are you sure you want to delete this video?')) {
      setVideos(prev => prev.filter(v => v.id !== videoId));
      addToast('Video deleted', 'info');
    }
  };

  return (
    <div className="space-y-8 pb-12">
      
      {/* Studio Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-red-900 via-zinc-900 to-zinc-950 text-white shadow-2xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Tv className="w-6 h-6 text-red-500" />
            <h1 className="font-extrabold text-2xl">ViewTube Studio</h1>
          </div>
          <p className="text-xs text-zinc-300">
            Welcome back, {currentUser.displayName}! Manage your channel analytics, uploads, and earnings.
          </p>
        </div>

        <button
          onClick={() => setIsUploadModalOpen(true)}
          className="px-5 py-2.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-red-500/30 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Upload New Video</span>
        </button>
      </div>

      {/* Analytics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-md space-y-2">
          <div className="flex justify-between items-center text-zinc-400">
            <span className="text-xs font-semibold">Total Channel Views</span>
            <Eye className="w-4 h-4 text-sky-500" />
          </div>
          <p className="font-extrabold text-2xl text-zinc-900 dark:text-white">
            {totalViews.toLocaleString()}
          </p>
          <p className="text-[11px] text-emerald-500 font-bold flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +14.2% this month
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-md space-y-2">
          <div className="flex justify-between items-center text-zinc-400">
            <span className="text-xs font-semibold">Watch Time (Hours)</span>
            <Clock className="w-4 h-4 text-purple-500" />
          </div>
          <p className="font-extrabold text-2xl text-zinc-900 dark:text-white">
            {totalWatchHours.toLocaleString()}
          </p>
          <p className="text-[11px] text-emerald-500 font-bold flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +8.5% this month
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-md space-y-2">
          <div className="flex justify-between items-center text-zinc-400">
            <span className="text-xs font-semibold">Subscribers</span>
            <Users className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="font-extrabold text-2xl text-zinc-900 dark:text-white">
            {currentUser.subscribersCount.toLocaleString()}
          </p>
          <p className="text-[11px] text-emerald-500 font-bold flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +240 new
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-md space-y-2">
          <div className="flex justify-between items-center text-zinc-400">
            <span className="text-xs font-semibold">Est. Revenue</span>
            <DollarSign className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="font-extrabold text-2xl text-emerald-600 dark:text-emerald-400">
            ${estimatedRevenue}
          </p>
          <p className="text-[11px] text-zinc-400 font-medium">Monetization Active</p>
        </div>

      </div>

      {/* Videos Content Table */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-xl p-6 space-y-4">
        <h3 className="font-extrabold text-base text-zinc-900 dark:text-white flex items-center gap-2">
          <BarChart2 className="w-5 h-5 text-red-600" />
          <span>Channel Videos Manager</span>
        </h3>

        {myVideos.length === 0 ? (
          <p className="text-xs text-zinc-500 py-6 text-center">No videos uploaded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-700 dark:text-zinc-300">
              <thead className="bg-zinc-50 dark:bg-zinc-800/50 uppercase font-bold text-[10px] text-zinc-400 border-b border-zinc-200 dark:border-zinc-800">
                <tr>
                  <th className="p-3">Video</th>
                  <th className="p-3">Visibility</th>
                  <th className="p-3">Upload Date</th>
                  <th className="p-3">Views</th>
                  <th className="p-3">Likes</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                {myVideos.map(v => (
                  <tr key={v.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors">
                    <td className="p-3">
                      <div className="flex items-center gap-3 min-w-[200px]">
                        <div className="w-16 aspect-video rounded-lg overflow-hidden bg-black flex-shrink-0">
                          <img src={v.thumbnailUrl} alt="Thumb" className="w-full h-full object-cover" />
                        </div>
                        <span className="font-bold text-zinc-900 dark:text-white line-clamp-1">{v.title}</span>
                      </div>
                    </td>
                    <td className="p-3">
                      <span className="capitalize px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-[11px] font-semibold">
                        {v.visibility}
                      </span>
                    </td>
                    <td className="p-3 text-zinc-400">{new Date(v.uploadDate).toLocaleDateString()}</td>
                    <td className="p-3 font-semibold">{v.views}</td>
                    <td className="p-3 font-semibold">{v.likesCount}</td>
                    <td className="p-3 text-right space-x-1">
                      <button 
                        onClick={() => handleStartEdit(v)}
                        className="p-1.5 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300"
                        title="Edit details"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteVideo(v.id)}
                        className="p-1.5 rounded-lg hover:bg-red-100 text-red-600"
                        title="Delete video"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Video Modal */}
      {editingVideo && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-lg text-zinc-900 dark:text-white">Edit Video Details</h3>
            
            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Title</label>
                <input 
                  type="text" 
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  className="w-full bg-zinc-100 dark:bg-zinc-800 px-3 py-2 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Description</label>
                <textarea 
                  rows={3}
                  value={editDesc}
                  onChange={e => setEditDesc(e.target.value)}
                  className="w-full bg-zinc-100 dark:bg-zinc-800 px-3 py-2 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingVideo(null)}
                  className="px-4 py-2 bg-zinc-200 dark:bg-zinc-800 text-xs font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-600 text-white text-xs font-semibold rounded-xl"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
