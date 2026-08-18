import React from 'react';
import { Clock, Play } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { VideoCard } from '../components/VideoCard';

export const WatchLaterView: React.FC = () => {
  const { watchLaterVideos, videos, navigateToWatch } = useApp();

  const savedList = videos.filter(v => watchLaterVideos.includes(v.id));

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row gap-6 p-6 rounded-3xl bg-gradient-to-r from-indigo-900 via-zinc-900 to-zinc-950 text-white shadow-xl">
        <div className="w-full sm:w-64 aspect-video rounded-2xl overflow-hidden bg-black flex-shrink-0 relative">
          <img 
            src={savedList[0]?.thumbnailUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80'} 
            alt="Watch Later" 
            className="w-full h-full object-cover" 
          />
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <Clock className="w-10 h-10 text-white" />
          </div>
        </div>

        <div className="flex-1 space-y-3">
          <h1 className="font-extrabold text-2xl">Watch Later Queue</h1>
          <p className="text-xs text-zinc-300">{savedList.length} videos saved for later viewing</p>
          {savedList.length > 0 && (
            <button 
              onClick={() => navigateToWatch(savedList[0].id)}
              className="px-6 py-2.5 bg-white text-zinc-900 font-bold text-xs rounded-full flex items-center gap-2 shadow-lg"
            >
              <Play className="w-4 h-4 fill-current ml-0.5" />
              <span>Play All</span>
            </button>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {savedList.map(v => (
          <VideoCard key={v.id} video={v} layout="horizontal" />
        ))}
      </div>
    </div>
  );
};
