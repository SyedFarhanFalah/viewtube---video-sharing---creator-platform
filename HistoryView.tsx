import React, { useState } from 'react';
import { History as HistoryIcon, Trash2, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { VideoCard } from '../components/VideoCard';

export const HistoryView: React.FC = () => {
  const { watchHistory, clearWatchHistory, videos } = useApp();
  const [filterQuery, setFilterQuery] = useState('');

  const historyVideos = watchHistory
    .map(h => videos.find(v => v.id === h.videoId))
    .filter((v): v is typeof videos[0] => Boolean(v))
    .filter(v => !filterQuery || v.title.toLowerCase().includes(filterQuery.toLowerCase()));

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <HistoryIcon className="w-6 h-6 text-red-600" />
          <h1 className="font-extrabold text-2xl text-zinc-900 dark:text-white">Watch History</h1>
        </div>

        {watchHistory.length > 0 && (
          <button
            onClick={clearWatchHistory}
            className="px-4 py-2 bg-red-50 dark:bg-red-950/30 text-red-600 font-bold text-xs rounded-xl flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear Watch History</span>
          </button>
        )}
      </div>

      {watchHistory.length > 0 && (
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
          <input 
            type="text" 
            placeholder="Search watch history..." 
            value={filterQuery}
            onChange={e => setFilterQuery(e.target.value)}
            className="w-full bg-zinc-100 dark:bg-zinc-800 pl-9 pr-3 py-2 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none"
          />
        </div>
      )}

      {historyVideos.length === 0 ? (
        <p className="text-xs text-zinc-500 py-12 text-center">No videos in your watch history.</p>
      ) : (
        <div className="space-y-3">
          {historyVideos.map(v => (
            <VideoCard key={v.id} video={v} layout="horizontal" />
          ))}
        </div>
      )}
    </div>
  );
};
