import React, { useState } from 'react';
import { 
  CheckCircle2, 
  MoreVertical, 
  Clock, 
  ListPlus, 
  Share2, 
  Eye, 
  Play 
} from 'lucide-react';
import { Video } from '../types';
import { useApp } from '../context/AppContext';

interface VideoCardProps {
  video: Video;
  layout?: 'grid' | 'horizontal';
}

export const VideoCard: React.FC<VideoCardProps> = ({ video, layout = 'grid' }) => {
  const { 
    navigateToWatch, 
    navigateToChannel, 
    toggleWatchLater, 
    watchLaterVideos, 
    openShareModal, 
    openPlaylistModal 
  } = useApp();

  const [showMenu, setShowMenu] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const isSavedWatchLater = watchLaterVideos.includes(video.id);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const formatViews = (views: number) => {
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M`;
    if (views >= 1000) return `${(views / 1000).toFixed(1)}K`;
    return views.toString();
  };

  const getTimeAgo = (dateStr: string) => {
    const past = new Date(dateStr).getTime();
    const now = Date.now();
    const diffHours = Math.floor((now - past) / (1000 * 60 * 60));
    if (diffHours < 24) return `${diffHours} hours ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 30) return `${diffDays} days ago`;
    const diffMonths = Math.floor(diffDays / 30);
    return `${diffMonths} months ago`;
  };

  if (layout === 'horizontal') {
    return (
      <div 
        onClick={() => navigateToWatch(video.id)}
        className="flex flex-col sm:flex-row gap-3 group cursor-pointer p-2 rounded-2xl hover:bg-zinc-100 dark:hover:bg-zinc-800/60 transition-colors"
      >
        <div className="relative w-full sm:w-52 aspect-video rounded-xl overflow-hidden bg-zinc-900 flex-shrink-0">
          <img 
            src={video.thumbnailUrl} 
            alt={video.title} 
            onError={(e) => {
              const target = e.currentTarget;
              const cleanId = video.id.replace('vid-', '').replace('short-', '');
              if (!target.src.includes('ytimg')) {
                target.src = `https://i.ytimg.com/vi/${cleanId}/hqdefault.jpg`;
              } else {
                target.src = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80';
              }
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <span className="absolute bottom-1.5 right-1.5 bg-black/80 backdrop-blur-sm text-white text-[11px] font-mono px-1.5 py-0.5 rounded font-medium">
            {formatDuration(video.duration)}
          </span>
        </div>

        <div className="flex-1 min-w-0 py-0.5 flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 line-clamp-2 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
              {video.title}
            </h3>
            <div 
              onClick={(e) => { e.stopPropagation(); navigateToChannel(video.channelId); }}
              className="flex items-center gap-1 mt-1 text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            >
              <span>{video.channelName}</span>
              {video.channelVerified && <CheckCircle2 className="w-3 h-3 text-blue-500" />}
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {formatViews(video.views)} views • {getTimeAgo(video.uploadDate)}
            </p>
          </div>
          <p className="text-xs text-zinc-400 line-clamp-1 mt-2 hidden sm:block">
            {video.description}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="flex flex-col group cursor-pointer relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => { setIsHovered(false); setShowMenu(false); }}
    >
      {/* Thumbnail Container */}
      <div 
        onClick={() => navigateToWatch(video.id)}
        className="relative w-full aspect-video rounded-2xl overflow-hidden bg-zinc-900 shadow-md group-hover:shadow-xl transition-all"
      >
        <img 
          src={video.thumbnailUrl} 
          alt={video.title} 
          onError={(e) => {
            const target = e.currentTarget;
            const cleanId = video.id.replace('vid-', '').replace('short-', '');
            if (!target.src.includes('ytimg')) {
              target.src = `https://i.ytimg.com/vi/${cleanId}/hqdefault.jpg`;
            } else {
              target.src = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80';
            }
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {/* Hover play preview overlay */}
        {isHovered && (
          <div className="absolute inset-0 bg-black/30 backdrop-blur-[1px] flex items-center justify-center transition-all">
            <div className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg transform scale-90 group-hover:scale-100 transition-transform">
              <Play className="w-5 h-5 fill-current ml-0.5" />
            </div>
          </div>
        )}

        {/* Duration badge */}
        <span className="absolute bottom-2 right-2 bg-black/80 backdrop-blur-sm text-white text-[11px] font-mono px-2 py-0.5 rounded-md font-semibold">
          {formatDuration(video.duration)}
        </span>
      </div>

      {/* Meta Content */}
      <div className="flex gap-3 mt-3 px-1">
        
        {/* Channel Avatar */}
        <button 
          onClick={(e) => { e.stopPropagation(); navigateToChannel(video.channelId); }}
          className="flex-shrink-0 focus:outline-none"
        >
          <img 
            src={video.channelAvatar} 
            alt={video.channelName} 
            className="w-9 h-9 rounded-full object-cover ring-2 ring-transparent hover:ring-red-500 transition-all"
          />
        </button>

        {/* Title and stats */}
        <div className="flex-1 min-w-0" onClick={() => navigateToWatch(video.id)}>
          <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 line-clamp-2 leading-snug group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
            {video.title}
          </h3>

          <div 
            onClick={(e) => { e.stopPropagation(); navigateToChannel(video.channelId); }}
            className="flex items-center gap-1 mt-1 text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
          >
            <span className="truncate">{video.channelName}</span>
            {video.channelVerified && <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />}
          </div>

          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            {formatViews(video.views)} views • {getTimeAgo(video.uploadDate)}
          </p>
        </div>

        {/* Three Dots Menu Button */}
        <div className="relative">
          <button
            onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }}
            className="p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            title="Options"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {showMenu && (
            <div 
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-8 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-2xl py-1.5 w-48 text-xs z-30"
            >
              <button
                onClick={() => { toggleWatchLater(video.id); setShowMenu(false); }}
                className="w-full flex items-center gap-3 px-3 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-left"
              >
                <Clock className="w-4 h-4 text-zinc-500" />
                <span>{isSavedWatchLater ? 'Remove from Watch Later' : 'Save to Watch Later'}</span>
              </button>

              <button
                onClick={() => { openPlaylistModal(video.id); setShowMenu(false); }}
                className="w-full flex items-center gap-3 px-3 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-left"
              >
                <ListPlus className="w-4 h-4 text-zinc-500" />
                <span>Save to Playlist</span>
              </button>

              <button
                onClick={() => { openShareModal(video); setShowMenu(false); }}
                className="w-full flex items-center gap-3 px-3 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-left"
              >
                <Share2 className="w-4 h-4 text-zinc-500" />
                <span>Share Video</span>
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
