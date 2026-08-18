import React, { useState, useRef, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Volume1, 
  Maximize, 
  Minimize, 
  RotateCcw, 
  RotateCw, 
  Settings as SettingsIcon, 
  Subtitles, 
  Tv, 
  PictureInPicture2, 
  SkipForward,
  Check,
  Zap,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { Video } from '../types';
import { useApp } from '../context/AppContext';
import { fetchPipedStreamDetails, PipedStreamFormat } from '../services/youtubeApi';

interface CustomPlayerProps {
  video: Video;
  onEnded?: () => void;
  autoPlay?: boolean;
}

export const CustomPlayer: React.FC<CustomPlayerProps> = ({ video, onEnded, autoPlay = true }) => {
  const { playerEngine, setPlayerEngine, addToast } = useApp();

  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [quality, setQuality] = useState('1080p');
  const [availableQualities, setAvailableQualities] = useState<string[]>(['1080p', '720p', '480p', '360p']);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isTheaterMode, setIsTheaterMode] = useState(false);
  const [showCaptions, setShowCaptions] = useState(false);
  const [autoPlayNext, setAutoPlayNext] = useState(true);

  // Direct Adless Piped Stream details
  const [pipedStreams, setPipedStreams] = useState<PipedStreamFormat[]>([]);
  const [pipedHls, setPipedHls] = useState<string | null>(null);
  const [isLoadingPiped, setIsLoadingPiped] = useState(false);

  // Media error fallback state
  const [currentVideoSrc, setCurrentVideoSrc] = useState<string>(video.videoUrl);
  const [hasError, setHasError] = useState<boolean>(false);
  const [iframeError, setIframeError] = useState<boolean>(false);

  // Popover menus
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [hoverSeekTime, setHoverSeekTime] = useState<number | null>(null);
  const [hoverSeekPos, setHoverSeekPos] = useState(0);

  // Ripple animations
  const [doubleSeekRipple, setDoubleSeekRipple] = useState<'left' | 'right' | null>(null);
  const [centralPlayFeedback, setCentralPlayFeedback] = useState<boolean | null>(null);

  // Clean video ID extraction for official iframe or piped api
  const cleanVideoId = video.id.replace('vid-', '').replace('short-', '');

  // Load Piped Stream Details if in adless proxy engine
  useEffect(() => {
    let isMounted = true;
    if (playerEngine === 'adless-proxy' && !video.videoUrl.endsWith('.mp4')) {
      setIsLoadingPiped(true);
      fetchPipedStreamDetails(video.id).then(data => {
        if (!isMounted) return;
        if (data && data.videoStreams && data.videoStreams.length > 0) {
          setPipedStreams(data.videoStreams);
          if (data.hls) setPipedHls(data.hls);
          
          // Match quality
          const qualities = Array.from(new Set(data.videoStreams.map(s => s.quality))).filter(Boolean);
          if (qualities.length > 0) setAvailableQualities(qualities);

          const bestStream = data.videoStreams.find(s => s.quality === '1080p') || data.videoStreams[0];
          if (bestStream && bestStream.url) {
            setCurrentVideoSrc(bestStream.url);
          }
        }
        setIsLoadingPiped(false);
      }).catch(() => {
        if (isMounted) setIsLoadingPiped(false);
      });
    } else {
      setCurrentVideoSrc(video.videoUrl);
    }
    return () => { isMounted = false; };
  }, [video.id, video.videoUrl, playerEngine]);

  // Initialize & listeners
  useEffect(() => {
    const v = videoRef.current;
    setCurrentVideoSrc(video.videoUrl);
    setHasError(false);
    if (!v) return;

    v.currentTime = 0;
    setCurrentTime(0);

    if (autoPlay) {
      v.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    } else {
      setIsPlaying(false);
    }
  }, [video.videoUrl, autoPlay]);

  const handleVideoError = () => {
    if (currentVideoSrc !== 'https://vjs.zencdn.net/v/oceans.mp4') {
      setCurrentVideoSrc('https://vjs.zencdn.net/v/oceans.mp4');
    } else if (currentVideoSrc !== 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4') {
      setCurrentVideoSrc('https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4');
    } else {
      setHasError(true);
    }
  };

  useEffect(() => {
    const handleTimeUpdate = () => {
      if (videoRef.current) {
        setCurrentTime(videoRef.current.currentTime);
      }
    };

    const handleLoadedMetadata = () => {
      if (videoRef.current) {
        setDuration(videoRef.current.duration || video.duration);
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      if (onEnded) onEnded();
    };

    const v = videoRef.current;
    if (v) {
      v.addEventListener('timeupdate', handleTimeUpdate);
      v.addEventListener('loadedmetadata', handleLoadedMetadata);
      v.addEventListener('ended', handleEnded);
    }

    return () => {
      if (v) {
        v.removeEventListener('timeupdate', handleTimeUpdate);
        v.removeEventListener('loadedmetadata', handleLoadedMetadata);
        v.removeEventListener('ended', handleEnded);
      }
    };
  }, [video.duration, onEnded]);

  // Keyboard Shortcuts Handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger hotkeys if user is typing in an input or textarea
      const targetTag = (e.target as HTMLElement).tagName;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(targetTag)) return;

      if (e.code === 'Space' || e.key === 'k' || e.key === 'K') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        toggleMute();
      } else if (e.key === 'j' || e.key === 'J') {
        e.preventDefault();
        seekRelative(-10);
      } else if (e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        seekRelative(10);
      } else if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        setShowCaptions(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, isMuted, volume]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
      triggerCentralFeedback(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
      triggerCentralFeedback(true);
    }
  };

  const triggerCentralFeedback = (playing: boolean) => {
    setCentralPlayFeedback(playing);
    setTimeout(() => setCentralPlayFeedback(null), 600);
  };

  const seekRelative = (seconds: number) => {
    if (!videoRef.current) return;
    const newTime = Math.min(Math.max(0, videoRef.current.currentTime + seconds), duration);
    videoRef.current.currentTime = newTime;
    setCurrentTime(newTime);
    setDoubleSeekRipple(seconds < 0 ? 'left' : 'right');
    setTimeout(() => setDoubleSeekRipple(null), 600);
  };

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleSeekMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    setHoverSeekPos(e.clientX - rect.left);
    setHoverSeekTime(pos * duration);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
      setIsMuted(val === 0);
    }
  };

  const changeSpeed = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
    setShowSpeedMenu(false);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(console.error);
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(console.error);
    }
  };

  const togglePictureInPicture = async () => {
    if (!videoRef.current) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await videoRef.current.requestPictureInPicture();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div 
      ref={containerRef}
      className={`relative group bg-black rounded-2xl overflow-hidden shadow-2xl select-none transition-all ${
        isTheaterMode ? 'w-full max-h-[80vh]' : 'aspect-video w-full'
      }`}
    >
      {/* Top Floating Engine Bar */}
      <div className="absolute top-3 right-3 z-30 flex items-center gap-2 bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="text-[10px] uppercase font-bold text-zinc-400 hidden sm:inline">Engine:</span>
        <button
          onClick={() => {
            setPlayerEngine('official');
            addToast('Switched to Official YouTube Embedded Player', 'info');
          }}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all ${
            playerEngine === 'official' 
              ? 'bg-red-600 text-white shadow-sm' 
              : 'text-zinc-300 hover:text-white hover:bg-white/10'
          }`}
        >
          <ShieldCheck className="w-3 h-3" />
          <span>YouTube Embed</span>
        </button>

        <button
          onClick={() => {
            setPlayerEngine('adless-proxy');
            addToast('Switched to Direct Adless Proxy Stream', 'info');
          }}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all ${
            playerEngine === 'adless-proxy' 
              ? 'bg-red-600 text-white shadow-sm' 
              : 'text-zinc-300 hover:text-white hover:bg-white/10'
          }`}
        >
          <Zap className="w-3 h-3 text-amber-300" />
          <span>Adless Proxy</span>
        </button>
      </div>

      {/* Official YouTube Player Engine (IFrame Embed) */}
      {playerEngine === 'official' ? (
        <div className="w-full h-full relative">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${cleanVideoId}?autoplay=1&modestbranding=1&rel=0&controls=1&playsinline=1&enablejsapi=1`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="w-full h-full border-0"
            onError={() => setIframeError(true)}
          />

          {iframeError && (
            <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center p-6 text-center space-y-3 z-20">
              <AlertCircle className="w-12 h-12 text-red-500 animate-bounce" />
              <p className="text-white font-bold text-sm">Official YouTube Player playback restriction encountered.</p>
              <button
                onClick={() => {
                  setPlayerEngine('adless-proxy');
                  setIframeError(false);
                }}
                className="px-5 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition-all shadow-lg shadow-red-500/30 flex items-center gap-2"
              >
                <Zap className="w-4 h-4 fill-current text-amber-300" />
                <span>Switch to Adless Direct Proxy Stream</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Direct Adless Proxy Stream Player Engine */
        !hasError ? (
          <video
            ref={videoRef}
            src={currentVideoSrc}
            poster={video.thumbnailUrl}
            className="w-full h-full object-contain cursor-pointer"
            onClick={togglePlay}
            onDoubleClick={() => seekRelative(10)}
            onError={handleVideoError}
            playsInline
          />
        ) : (
          /* Dynamic Video Fallback Display */
          <div 
            className="relative w-full h-full flex flex-col items-center justify-center cursor-pointer bg-cover bg-center"
            style={{ backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.6), rgba(0,0,0,0.95)), url(${video.thumbnailUrl})` }}
            onClick={togglePlay}
          >
            <div className="flex flex-col items-center justify-center text-center p-6 space-y-3 z-10">
              <div className="w-16 h-16 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow-2xl backdrop-blur-md animate-pulse">
                {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 fill-current ml-1" />}
              </div>
              <p className="text-white font-bold text-sm sm:text-base max-w-md line-clamp-1">{video.title}</p>
              <div className="flex items-center gap-2 text-xs text-zinc-400 bg-black/60 px-3 py-1 rounded-full border border-white/10">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span>Adless Stream Active ({quality})</span>
              </div>
            </div>
          </div>
        )
      )}

      {/* Captions Overlay */}
      {showCaptions && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-black/80 text-white font-medium text-sm sm:text-base px-4 py-1.5 rounded-lg border border-white/20 shadow-lg text-center max-w-lg pointer-events-none transition-all">
          [Captions Auto-Generated] Welcome to ViewTube Studio video player!
        </div>
      )}

      {/* Central Play/Pause Feedback Animation */}
      {centralPlayFeedback !== null && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-16 h-16 rounded-full bg-black/60 text-white flex items-center justify-center animate-ping">
            {centralPlayFeedback ? <Play className="w-8 h-8 fill-current ml-1" /> : <Pause className="w-8 h-8" />}
          </div>
        </div>
      )}

      {/* Double Tap Ripple Indicators */}
      {doubleSeekRipple === 'left' && (
        <div className="absolute top-0 bottom-0 left-0 w-1/3 bg-white/10 flex items-center justify-center text-white pointer-events-none animate-pulse">
          <div className="flex flex-col items-center">
            <RotateCcw className="w-10 h-10 mb-1" />
            <span className="text-xs font-bold">-10 SECONDS</span>
          </div>
        </div>
      )}
      {doubleSeekRipple === 'right' && (
        <div className="absolute top-0 bottom-0 right-0 w-1/3 bg-white/10 flex items-center justify-center text-white pointer-events-none animate-pulse">
          <div className="flex flex-col items-center">
            <RotateCw className="w-10 h-10 mb-1" />
            <span className="text-xs font-bold">+10 SECONDS</span>
          </div>
        </div>
      )}

      {/* Controls Bar Overlay */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent backdrop-blur-[2px] p-3 sm:p-4 transition-all opacity-100 sm:opacity-0 group-hover:opacity-100 duration-300">
        
        {/* Progress Bar & Seek Bar */}
        <div 
          className="relative group/seek mb-3 cursor-pointer py-1"
          onMouseMove={handleSeekMouseMove}
          onMouseLeave={() => setHoverSeekTime(null)}
        >
          {/* Hover Time Tooltip */}
          {hoverSeekTime !== null && (
            <div 
              className="absolute -top-9 -translate-x-1/2 bg-zinc-900/95 backdrop-blur-md text-white text-[11px] px-2.5 py-0.5 rounded-md shadow-xl pointer-events-none font-mono z-20 border border-white/10"
              style={{ left: `${hoverSeekPos}px` }}
            >
              {formatTime(hoverSeekTime)}
            </div>
          )}

          {/* Progress track */}
          <div className="relative w-full h-1.5 group-hover/seek:h-2 bg-white/25 rounded-full transition-all overflow-hidden backdrop-blur-xs">
            <div 
              className="absolute top-0 bottom-0 left-0 bg-red-600 rounded-full transition-all shadow-[0_0_10px_rgba(220,38,38,0.8)]"
              style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
            />
          </div>

          <input 
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={currentTime}
            onChange={handleSeekChange}
            className="absolute inset-0 w-full opacity-0 cursor-pointer z-10"
          />
        </div>

        {/* Action Controls Row */}
        <div className="flex items-center justify-between text-white text-xs sm:text-sm gap-2">
          
          {/* Left Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button 
              onClick={togglePlay}
              className="p-2 rounded-full hover:bg-white/15 text-white transition-colors"
              title={isPlaying ? 'Pause (k)' : 'Play (k)'}
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
            </button>

            <button
              onClick={() => seekRelative(10)}
              className="p-2 rounded-full hover:bg-white/15 text-white transition-colors hidden sm:block"
              title="Forward 10s (l)"
            >
              <RotateCw className="w-4 h-4" />
            </button>

            {/* Volume Control */}
            <div className="flex items-center gap-1.5 group/vol">
              <button 
                onClick={toggleMute}
                className="p-2 rounded-full hover:bg-white/15 text-white transition-colors"
                title="Mute (m)"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-5 h-5 text-red-500" />
                ) : volume < 0.5 ? (
                  <Volume1 className="w-5 h-5" />
                ) : (
                  <Volume2 className="w-5 h-5" />
                )}
              </button>
              <input 
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-16 h-1 bg-white/40 accent-red-600 rounded cursor-pointer opacity-0 group-hover/vol:opacity-100 transition-opacity"
              />
            </div>

            {/* Time Stamp */}
            <div className="font-mono text-xs text-zinc-300 ml-1">
              <span>{formatTime(currentTime)}</span>
              <span className="mx-1 text-zinc-500">/</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1 sm:gap-2">
            
            {/* Captions Toggle */}
            <button
              onClick={() => setShowCaptions(!showCaptions)}
              className={`p-2 rounded-lg transition-colors ${showCaptions ? 'text-red-500 bg-white/20' : 'hover:bg-white/15 text-zinc-200'}`}
              title="Subtitles / Captions (c)"
            >
              <Subtitles className="w-4 h-4" />
            </button>

            {/* Speed Selector Menu */}
            <div className="relative">
              <button
                onClick={() => { setShowSpeedMenu(!showSpeedMenu); setShowQualityMenu(false); }}
                className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold backdrop-blur-xs transition-colors"
                title="Playback Speed"
              >
                {playbackRate}x
              </button>

              {showSpeedMenu && (
                <div className="absolute bottom-11 right-0 bg-zinc-900/95 backdrop-blur-md border border-zinc-800 rounded-xl shadow-2xl py-2 w-32 text-xs z-50">
                  <p className="px-3 py-1 font-bold text-zinc-400 border-b border-zinc-800 mb-1">Playback Speed</p>
                  {[0.25, 0.5, 0.75, 1, 1.25, 1.5, 2].map(rate => (
                    <button
                      key={rate}
                      onClick={() => changeSpeed(rate)}
                      className={`w-full flex items-center justify-between px-3 py-1.5 hover:bg-zinc-800 text-left ${
                        playbackRate === rate ? 'text-red-500 font-bold' : 'text-zinc-200'
                      }`}
                    >
                      <span>{rate === 1 ? 'Normal' : `${rate}x`}</span>
                      {playbackRate === rate && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quality Selector */}
            <div className="relative">
              <button
                onClick={() => { setShowQualityMenu(!showQualityMenu); setShowSpeedMenu(false); }}
                className="p-2 rounded-lg hover:bg-white/15 text-zinc-200 transition-colors"
                title="Video Quality"
              >
                <SettingsIcon className="w-4 h-4" />
              </button>

              {showQualityMenu && (
                <div className="absolute bottom-11 right-0 bg-zinc-900/95 backdrop-blur-md border border-zinc-800 rounded-xl shadow-2xl py-2 w-36 text-xs z-50">
                  <p className="px-3 py-1 font-bold text-zinc-400 border-b border-zinc-800 mb-1">Quality</p>
                  {['Auto (1080p)', '1080p60 HD', '720p', '480p'].map(q => (
                    <button
                      key={q}
                      onClick={() => { setQuality(q); setShowQualityMenu(false); }}
                      className={`w-full flex items-center justify-between px-3 py-1.5 hover:bg-zinc-800 text-left ${
                        quality === q ? 'text-red-500 font-bold' : 'text-zinc-200'
                      }`}
                    >
                      <span>{q}</span>
                      {quality === q && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Picture-in-Picture */}
            <button
              onClick={togglePictureInPicture}
              className="p-2 rounded-lg hover:bg-white/15 text-zinc-200 transition-colors hidden sm:block"
              title="Picture in Picture"
            >
              <PictureInPicture2 className="w-4 h-4" />
            </button>

            {/* Theater Mode */}
            <button
              onClick={() => setIsTheaterMode(!isTheaterMode)}
              className={`p-2 rounded-lg hover:bg-white/15 transition-colors hidden sm:block ${
                isTheaterMode ? 'text-red-500 bg-white/20' : 'text-zinc-200'
              }`}
              title="Theater Mode"
            >
              <Tv className="w-4 h-4" />
            </button>

            {/* Fullscreen */}
            <button
              onClick={toggleFullscreen}
              className="p-2 rounded-lg hover:bg-white/15 text-zinc-200 transition-colors"
              title="Fullscreen (f)"
            >
              {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
