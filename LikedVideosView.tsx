import React from 'react';
import { ThumbsUp, Play } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { VideoCard } from '../components/VideoCard';

export const LikedVideosView: React.FC = () => {
  const { likedVideos, videos, navigateToWatch } = useApp();

  const likedList = videos.filter(v => likedVideos.includes(v.id));

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row gap-6 p-6 rounded-3xl bg-gradient-to-r from-red-900 to-zinc-900 text-white shadow-xl">
        <div className="w-full sm:w-64 aspect-video rounded-2xl overflow-hidden bg-black flex-shrink-0 relative">
          <img 
            src={likedList[0]?.thumbnailUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80'} 
            alt="Liked" 
            className="w-full h-full object-cover" 
          />
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <ThumbsUp className="w-10 h-10 text-white fill-current" />
          </div>
        </div>

        <div className="flex-1 space-y-3">
          <h1 className="font-extrabold text-2xl">Liked Videos</h1>
          <p className="text-xs text-zinc-300">{likedList.length} videos saved</p>
          {likedList.length > 0 && (
            <button 
              onClick={() => navigateToWatch(likedList[0].id)}
              className="px-6 py-2.5 bg-white text-zinc-900 font-bold text-xs rounded-full flex items-center gap-2 shadow-lg"
            >
              <Play className="w-4 h-4 fill-current ml-0.5" />
              <span>Play All</span>
            </button>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {likedList.map(v => (
          <VideoCard key={v.id} video={v} layout="horizontal" />
        ))}
      </div>
    </div>
  );
};
