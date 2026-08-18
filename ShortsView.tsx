import React, { useState, useRef } from 'react';
import { 
  ThumbsUp, 
  ThumbsDown, 
  MessageSquare, 
  Share2, 
  Music2, 
  CheckCircle2, 
  ChevronUp, 
  ChevronDown, 
  Volume2, 
  VolumeX, 
  X,
  Play,
  Pause
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Video } from '../types';

export const ShortsView: React.FC = () => {
  const { 
    videos, 
    subscriptions, 
    toggleSubscription, 
    likedVideos, 
    toggleLikeVideo, 
    openShareModal,
    navigateToChannel,
    addToast 
  } = useApp();

  const shortsList = videos.filter(v => v.isShort).length > 0 ? videos.filter(v => v.isShort) : videos;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [showCommentsDrawer, setShowCommentsDrawer] = useState(false);
  const [videoSrc, setVideoSrc] = useState<string>('');
  const [hasError, setHasError] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);

  const currentShort = shortsList[currentIndex];

  React.useEffect(() => {
    if (currentShort) {
      setVideoSrc(currentShort.videoUrl);
      setHasError(false);
    }
  }, [currentShort]);

  const handleVideoError = () => {
    if (videoSrc !== 'https://vjs.zencdn.net/v/oceans.mp4') {
      setVideoSrc('https://vjs.zencdn.net/v/oceans.mp4');
    } else {
      setHasError(true);
    }
  };

  if (shortsList.length === 0) {
    return (
      <div className="text-center py-20 text-zinc-500">
        No Shorts available right now. Upload one in Studio!
      </div>
    );
  }

  const isLiked = currentShort ? likedVideos.includes(currentShort.id) : false;
  const isSubscribed = currentShort ? subscriptions.includes(currentShort.channelId) : false;

  const nextShort = () => {
    if (currentIndex < shortsList.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setIsPlaying(true);
    }
  };

  const prevShort = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setIsPlaying(true);
    }
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  return (
    <div className="relative h-[calc(100vh-4.5rem)] flex items-center justify-center py-2 select-none">
      
      {/* Up / Down Keyboard or Touch Nav Controls */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-3 z-30 hidden sm:flex">
        <button
          onClick={prevShort}
          disabled={currentIndex === 0}
          className="p-3 rounded-full bg-zinc-800/80 hover:bg-zinc-700 disabled:opacity-30 text-white shadow-xl transition-all"
          title="Previous Short"
        >
          <ChevronUp className="w-5 h-5" />
        </button>
        <button
          onClick={nextShort}
          disabled={currentIndex === shortsList.length - 1}
          className="p-3 rounded-full bg-zinc-800/80 hover:bg-zinc-700 disabled:opacity-30 text-white shadow-xl transition-all"
          title="Next Short"
        >
          <ChevronDown className="w-5 h-5" />
        </button>
      </div>

      {/* Main Reel Container */}
      <div className="relative w-full max-w-sm h-full rounded-3xl overflow-hidden bg-black shadow-2xl flex items-center justify-center border border-zinc-800">
        
        {/* Short Video Element */}
        {!hasError ? (
          <video
            ref={videoRef}
            src={videoSrc || currentShort.videoUrl}
            poster={currentShort.thumbnailUrl}
            className="w-full h-full object-cover cursor-pointer"
            autoPlay
            loop
            muted={isMuted}
            onClick={togglePlay}
            onError={handleVideoError}
            playsInline
          />
        ) : (
          <div 
            className="relative w-full h-full flex flex-col items-center justify-center cursor-pointer bg-cover bg-center"
            style={{ backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.4), rgba(0,0,0,0.85)), url(${currentShort.thumbnailUrl})` }}
            onClick={togglePlay}
          >
            <div className="flex flex-col items-center justify-center text-center p-6 space-y-2 z-10">
              <div className="w-14 h-14 rounded-full bg-red-600 text-white flex items-center justify-center shadow-2xl animate-pulse">
                {isPlaying ? <Pause className="w-7 h-7" /> : <Play className="w-7 h-7 fill-current ml-1" />}
              </div>
              <p className="text-white font-bold text-xs max-w-[200px] line-clamp-2">{currentShort.title}</p>
            </div>
          </div>
        )}

        {/* Mute / Unmute Button */}
        <button
          onClick={() => setIsMuted(!isMuted)}
          className="absolute top-4 right-4 p-2.5 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors z-20"
        >
          {isMuted ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4" />}
        </button>

        {/* Play/Pause Overlay indicator when paused */}
        {!isPlaying && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/30">
            <div className="w-16 h-16 rounded-full bg-black/70 text-white flex items-center justify-center shadow-xl">
              <Play className="w-8 h-8 fill-current ml-1" />
            </div>
          </div>
        )}

        {/* Bottom Metadata Info Overlay */}
        <div className="absolute bottom-0 left-0 right-16 p-4 bg-gradient-to-t from-black/90 via-black/40 to-transparent text-white space-y-2 z-20">
          
          {/* Channel Row */}
          <div className="flex items-center gap-2">
            <img 
              src={currentShort.channelAvatar} 
              alt="Avatar" 
              className="w-8 h-8 rounded-full object-cover cursor-pointer"
              onClick={() => navigateToChannel(currentShort.channelId)}
            />
            <span 
              className="font-bold text-xs cursor-pointer hover:underline truncate"
              onClick={() => navigateToChannel(currentShort.channelId)}
            >
              {currentShort.channelName}
            </span>
            {currentShort.channelVerified && <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />}

            <button
              onClick={() => toggleSubscription(currentShort.channelId)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors ml-1 ${
                isSubscribed ? 'bg-white/20 text-white' : 'bg-red-600 hover:bg-red-700 text-white'
              }`}
            >
              {isSubscribed ? 'Subscribed' : 'Subscribe'}
            </button>
          </div>

          {/* Title */}
          <p className="text-xs text-zinc-100 font-medium line-clamp-2">{currentShort.title}</p>

          {/* Audio Track Tag */}
          <div className="flex items-center gap-1.5 text-[10px] text-zinc-300 font-mono">
            <Music2 className="w-3.5 h-3.5 animate-spin" />
            <span>Original Audio - {currentShort.channelName}</span>
          </div>
        </div>

        {/* Right Vertical Action Bar */}
        <div className="absolute bottom-6 right-3 flex flex-col items-center gap-5 z-20 text-white">
          
          {/* Like */}
          <button
            onClick={() => toggleLikeVideo(currentShort.id)}
            className="flex flex-col items-center gap-1 group"
          >
            <div className={`p-3 rounded-full backdrop-blur-md transition-all ${
              isLiked ? 'bg-red-600 text-white shadow-lg shadow-red-500/30' : 'bg-black/60 hover:bg-black/80'
            }`}>
              <ThumbsUp className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
            </div>
            <span className="text-[10px] font-bold">{currentShort.likesCount}</span>
          </button>

          {/* Dislike */}
          <button
            onClick={() => addToast('Feedback registered', 'info')}
            className="flex flex-col items-center gap-1"
          >
            <div className="p-3 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md transition-all">
              <ThumbsDown className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold">Dislike</span>
          </button>

          {/* Comments */}
          <button
            onClick={() => setShowCommentsDrawer(true)}
            className="flex flex-col items-center gap-1"
          >
            <div className="p-3 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md transition-all">
              <MessageSquare className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold">{currentShort.commentsCount}</span>
          </button>

          {/* Share */}
          <button
            onClick={() => openShareModal(currentShort)}
            className="flex flex-col items-center gap-1"
          >
            <div className="p-3 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md transition-all">
              <Share2 className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold">Share</span>
          </button>

        </div>

      </div>

      {/* Comments Drawer Modal for Shorts */}
      {showCommentsDrawer && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-t-3xl sm:rounded-3xl max-w-sm w-full p-6 shadow-2xl relative max-h-[70vh] flex flex-col">
            <div className="flex justify-between items-center pb-3 border-b border-zinc-200 dark:border-zinc-800 mb-4">
              <h3 className="font-bold text-sm text-zinc-900 dark:text-white">Shorts Comments</h3>
              <button onClick={() => setShowCommentsDrawer(false)} className="text-zinc-400 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs text-zinc-700 dark:text-zinc-300">
              <div className="p-3 bg-zinc-100 dark:bg-zinc-800/60 rounded-xl">
                <span className="font-bold text-zinc-900 dark:text-white block">Alex Dev</span>
                <span>Love this short clip! High energy edit 🔥</span>
              </div>
              <div className="p-3 bg-zinc-100 dark:bg-zinc-800/60 rounded-xl">
                <span className="font-bold text-zinc-900 dark:text-white block">CodeCraft</span>
                <span>Subscribed right away! Keep these coming!</span>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
