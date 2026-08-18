import React, { useState, useEffect } from 'react';
import { 
  ThumbsUp, 
  ThumbsDown, 
  Share2, 
  ListPlus, 
  Download, 
  Bell, 
  BellRing, 
  BellOff, 
  CheckCircle2, 
  MessageSquare, 
  Heart, 
  Pin, 
  Smile, 
  MoreVertical, 
  Trash2, 
  Edit2, 
  CornerDownRight, 
  ChevronDown, 
  ChevronUp 
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CustomPlayer } from '../components/CustomPlayer';
import { VideoCard } from '../components/VideoCard';
import { Comment, Video } from '../types';
import { fetchVideoCommentsApi } from '../services/youtubeApi';

export const WatchView: React.FC = () => {
  const { 
    selectedVideoId, 
    videos, 
    currentUser, 
    subscriptions, 
    toggleSubscription, 
    likedVideos, 
    toggleLikeVideo, 
    openShareModal, 
    openPlaylistModal, 
    navigateToChannel,
    navigateToWatch,
    addToast,
    youtubeApiKey
  } = useApp();

  const [video, setVideo] = useState<Video | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [commentInput, setCommentInput] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [bellOption, setBellOption] = useState<'all' | 'personalized' | 'none'>('all');
  const [showBellDropdown, setShowBellDropdown] = useState(false);
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [replyInput, setReplyInput] = useState('');

  const currentVideo = videos.find(v => v.id === selectedVideoId) || videos[0];

  useEffect(() => {
    let isMounted = true;
    if (currentVideo) {
      setVideo(currentVideo);
      setIsLoadingComments(true);

      fetchVideoCommentsApi(currentVideo.id, youtubeApiKey).then(liveComments => {
        if (!isMounted) return;
        if (liveComments && liveComments.length > 0) {
          setComments(liveComments);
        } else {
          // Fallback mock comments
          setComments([
            {
              id: 'c-1',
              videoId: currentVideo.id,
              userId: 'user-techvision',
              userName: 'TechVision Studio',
              userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80',
              text: 'Super high quality production! The explanation in this video was super clear and helpful.',
              likesCount: 142,
              createdAt: new Date(Date.now() - 7200000).toISOString(),
              repliesCount: 1,
              isPinned: true,
              isHeartedByCreator: true,
              replies: [
                {
                  id: 'c-1-r-1',
                  videoId: currentVideo.id,
                  userId: currentVideo.channelId,
                  userName: currentVideo.channelName,
                  userAvatar: currentVideo.channelAvatar,
                  text: 'Thanks so much for watching! Really appreciate the kind words.',
                  likesCount: 38,
                  createdAt: new Date(Date.now() - 3600000).toISOString(),
                  repliesCount: 0,
                  parentId: 'c-1'
                }
              ]
            },
            {
              id: 'c-2',
              videoId: currentVideo.id,
              userId: 'user-soundwave',
              userName: 'SoundWave Music',
              userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=250&q=80',
              text: 'Great breakdown! Will definitely share this with my developer network.',
              likesCount: 45,
              createdAt: new Date(Date.now() - 18000000).toISOString(),
              repliesCount: 0
            }
          ]);
        }
        setIsLoadingComments(false);
      }).catch(() => {
        if (isMounted) setIsLoadingComments(false);
      });
    }
    return () => { isMounted = false; };
  }, [selectedVideoId, currentVideo, youtubeApiKey]);

  if (!currentVideo) return null;

  const isSubscribed = subscriptions.includes(currentVideo.channelId);
  const isLiked = likedVideos.includes(currentVideo.id);

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;

    const newComment: Comment = {
      id: `c-${Date.now()}`,
      videoId: currentVideo.id,
      userId: currentUser.id,
      userName: currentUser.displayName,
      userAvatar: currentUser.avatar,
      text: commentInput.trim(),
      likesCount: 0,
      createdAt: new Date().toISOString(),
      repliesCount: 0
    };

    setComments(prev => [newComment, ...prev]);
    setCommentInput('');
    addToast('Comment posted!', 'success');
  };

  const handleAddReply = (parentId: string) => {
    if (!replyInput.trim()) return;

    const newReply: Comment = {
      id: `c-reply-${Date.now()}`,
      videoId: currentVideo.id,
      userId: currentUser.id,
      userName: currentUser.displayName,
      userAvatar: currentUser.avatar,
      text: replyInput.trim(),
      likesCount: 0,
      createdAt: new Date().toISOString(),
      repliesCount: 0,
      parentId
    };

    setComments(prev => prev.map(c => {
      if (c.id === parentId) {
        return {
          ...c,
          replies: [...(c.replies || []), newReply],
          repliesCount: (c.repliesCount || 0) + 1
        };
      }
      return c;
    }));

    setReplyInput('');
    setReplyToId(null);
    addToast('Reply posted!', 'success');
  };

  const toggleCommentLike = (commentId: string) => {
    setComments(prev => prev.map(c => {
      if (c.id === commentId) {
        const liked = c.userLiked;
        return {
          ...c,
          likesCount: liked ? c.likesCount - 1 : c.likesCount + 1,
          userLiked: !liked
        };
      }
      return c;
    }));
  };

  const recommendedVideos = videos.filter(v => v.id !== currentVideo.id && !v.isShort);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-12">
      
      {/* Left Column: Video Player & Meta & Comments */}
      <div className="lg:col-span-2 space-y-4">
        
        {/* Custom Video Player */}
        <CustomPlayer 
          video={currentVideo} 
          onEnded={() => {
            if (recommendedVideos.length > 0) {
              navigateToWatch(recommendedVideos[0].id);
              addToast(`Autoplay: Playing ${recommendedVideos[0].title}`, 'info');
            }
          }}
        />

        {/* Video Title */}
        <h1 className="font-bold text-lg sm:text-xl text-zinc-900 dark:text-white leading-tight">
          {currentVideo.title}
        </h1>

        {/* Channel Row & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-zinc-200 dark:border-zinc-800">
          
          {/* Channel Info & Subscribe */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigateToChannel(currentVideo.channelId)}
              className="focus:outline-none"
            >
              <img 
                src={currentVideo.channelAvatar} 
                alt="Channel" 
                className="w-10 h-10 rounded-full object-cover ring-2 ring-transparent hover:ring-red-500 transition-all"
              />
            </button>
            <div>
              <div 
                onClick={() => navigateToChannel(currentVideo.channelId)}
                className="flex items-center gap-1 font-semibold text-sm text-zinc-900 dark:text-white cursor-pointer hover:underline"
              >
                <span>{currentVideo.channelName}</span>
                {currentVideo.channelVerified && <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />}
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">890K subscribers</p>
            </div>

            {/* Subscribe Button & Bell dropdown */}
            <div className="relative ml-2 flex items-center">
              <button
                onClick={() => toggleSubscription(currentVideo.channelId)}
                className={`px-4 py-2 rounded-full font-semibold text-xs transition-all ${
                  isSubscribed 
                    ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-300' 
                    : 'bg-red-600 hover:bg-red-700 text-white shadow-md shadow-red-500/20'
                }`}
              >
                {isSubscribed ? 'Subscribed' : 'Subscribe'}
              </button>

              {isSubscribed && (
                <button
                  onClick={() => setShowBellDropdown(!showBellDropdown)}
                  className="p-2 ml-1 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                >
                  {bellOption === 'all' ? <BellRing className="w-4 h-4 text-red-500" /> : bellOption === 'personalized' ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4 text-zinc-400" />}
                </button>
              )}

              {showBellDropdown && isSubscribed && (
                <div className="absolute top-11 left-0 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xl py-1 w-36 text-xs z-30">
                  <button
                    onClick={() => { setBellOption('all'); setShowBellDropdown(false); addToast('All notifications enabled', 'info'); }}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-left font-medium"
                  >
                    <BellRing className="w-3.5 h-3.5 text-red-500" />
                    <span>All</span>
                  </button>
                  <button
                    onClick={() => { setBellOption('personalized'); setShowBellDropdown(false); addToast('Personalized notifications', 'info'); }}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-left font-medium"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>Personalized</span>
                  </button>
                  <button
                    onClick={() => { setBellOption('none'); setShowBellDropdown(false); addToast('Notifications turned off', 'info'); }}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-left font-medium"
                  >
                    <BellOff className="w-3.5 h-3.5 text-zinc-400" />
                    <span>None</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            
            {/* Like / Dislike pill */}
            <div className="flex items-center bg-zinc-100 dark:bg-zinc-800/80 rounded-full border border-zinc-200 dark:border-zinc-700/60 overflow-hidden">
              <button
                onClick={() => toggleLikeVideo(currentVideo.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors ${
                  isLiked ? 'text-red-600 dark:text-red-400' : 'text-zinc-700 dark:text-zinc-300'
                }`}
              >
                <ThumbsUp className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                <span>{currentVideo.likesCount}</span>
              </button>
              <div className="w-[1px] h-4 bg-zinc-300 dark:bg-zinc-700" />
              <button
                onClick={() => addToast('Feedback registered', 'info')}
                className="px-3 py-2 text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                title="Dislike"
              >
                <ThumbsDown className="w-4 h-4" />
              </button>
            </div>

            {/* Share */}
            <button
              onClick={() => openShareModal(currentVideo)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/60 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>Share</span>
            </button>

            {/* Save to Playlist */}
            <button
              onClick={() => openPlaylistModal(currentVideo.id)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/60 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 transition-colors"
            >
              <ListPlus className="w-4 h-4" />
              <span>Save</span>
            </button>

            {/* Download */}
            <button
              onClick={() => addToast('Preparing offline video download...', 'info')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/60 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 transition-colors"
              title="Download Video"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* Expandable Description Box */}
        <div 
          onClick={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
          className="bg-zinc-100 dark:bg-zinc-800/60 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 p-4 rounded-2xl cursor-pointer transition-all space-y-2 text-xs"
        >
          <div className="flex items-center gap-3 font-semibold text-zinc-900 dark:text-white">
            <span>{(currentVideo.views).toLocaleString()} views</span>
            <span>{new Date(currentVideo.uploadDate).toLocaleDateString()}</span>
            <span className="text-red-600 dark:text-red-400 font-bold">#{currentVideo.category}</span>
          </div>

          <p className={`text-zinc-700 dark:text-zinc-300 whitespace-pre-line leading-relaxed ${
            isDescriptionExpanded ? '' : 'line-clamp-2'
          }`}>
            {currentVideo.description}
          </p>

          <button className="font-bold text-zinc-900 dark:text-white mt-1 text-[11px] uppercase tracking-wider flex items-center gap-1">
            <span>{isDescriptionExpanded ? 'Show Less' : '...more'}</span>
            {isDescriptionExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Comments Section */}
        <div className="pt-4 space-y-6">
          <div className="flex items-center gap-6">
            <h3 className="font-bold text-base text-zinc-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-red-600" />
              <span>{comments.length} Comments</span>
            </h3>
            <span className="text-xs text-zinc-500 font-semibold cursor-pointer hover:text-zinc-900 dark:hover:text-white">
              Sort by: Top comments
            </span>
          </div>

          {/* Add Comment Form */}
          <form onSubmit={handleAddComment} className="flex gap-3">
            <img src={currentUser.avatar} alt="User Avatar" className="w-9 h-9 rounded-full object-cover" />
            <div className="flex-1 space-y-2">
              <input 
                type="text" 
                placeholder="Add a comment... (Type @ to mention users)" 
                value={commentInput}
                onChange={e => setCommentInput(e.target.value)}
                className="w-full bg-transparent border-b border-zinc-300 dark:border-zinc-700 pb-1.5 text-xs text-zinc-900 dark:text-white placeholder-zinc-500 focus:outline-none focus:border-red-500 transition-colors"
              />
              <div className="flex items-center justify-between pt-1">
                <button 
                  type="button" 
                  onClick={() => setCommentInput(prev => prev + ' 😊')}
                  className="p-1 text-zinc-400 hover:text-amber-500 transition-colors"
                  title="Add emoji"
                >
                  <Smile className="w-4 h-4" />
                </button>
                <div className="flex gap-2">
                  {commentInput && (
                    <button 
                      type="button" 
                      onClick={() => setCommentInput('')}
                      className="px-3 py-1.5 rounded-full text-xs font-semibold text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    >
                      Cancel
                    </button>
                  )}
                  <button 
                    type="submit"
                    disabled={!commentInput.trim()}
                    className="px-4 py-1.5 rounded-full bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold text-xs transition-all shadow-sm"
                  >
                    Comment
                  </button>
                </div>
              </div>
            </div>
          </form>

          {/* Comment Item List */}
          <div className="space-y-4 pt-2">
            {comments.map(c => (
              <div key={c.id} className="space-y-2">
                
                <div className="flex gap-3 group">
                  <img src={c.userAvatar} alt="Avatar" className="w-8 h-8 rounded-full object-cover mt-0.5" />
                  
                  <div className="flex-1 min-w-0 space-y-1">
                    
                    {/* Header line */}
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-zinc-900 dark:text-white">{c.userName}</span>
                      <span className="text-[10px] text-zinc-400">
                        {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {c.isPinned && (
                        <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-[10px] font-semibold text-zinc-700 dark:text-zinc-300">
                          <Pin className="w-3 h-3 text-red-500 fill-current" /> Pinned
                        </span>
                      )}
                    </div>

                    {/* Text */}
                    <p className="text-xs text-zinc-800 dark:text-zinc-200 leading-relaxed">{c.text}</p>

                    {/* Comment Actions */}
                    <div className="flex items-center gap-4 text-xs pt-1 text-zinc-500">
                      <button 
                        onClick={() => toggleCommentLike(c.id)}
                        className={`flex items-center gap-1 hover:text-red-500 transition-colors ${c.userLiked ? 'text-red-600 font-bold' : ''}`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>{c.likesCount}</span>
                      </button>

                      <button 
                        onClick={() => setReplyToId(replyToId === c.id ? null : c.id)}
                        className="hover:text-zinc-900 dark:hover:text-white font-semibold transition-colors"
                      >
                        Reply
                      </button>

                      {c.isHeartedByCreator && (
                        <span className="flex items-center gap-1 text-[10px] text-rose-500 font-semibold" title="Hearted by creator">
                          <Heart className="w-3 h-3 fill-current" />
                          <span>Creator</span>
                        </span>
                      )}
                    </div>

                    {/* Inline Reply Box */}
                    {replyToId === c.id && (
                      <div className="flex gap-2 pt-2">
                        <input 
                          type="text" 
                          placeholder={`Reply to ${c.userName}...`} 
                          value={replyInput}
                          onChange={e => setReplyInput(e.target.value)}
                          className="flex-1 bg-zinc-100 dark:bg-zinc-800 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                          autoFocus
                        />
                        <button 
                          onClick={() => handleAddReply(c.id)}
                          className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold"
                        >
                          Send
                        </button>
                      </div>
                    )}

                  </div>
                </div>

                {/* Nested Replies Thread */}
                {c.replies && c.replies.length > 0 && (
                  <div className="pl-11 space-y-3 border-l-2 border-zinc-200 dark:border-zinc-800 ml-4 pt-1">
                    {c.replies.map(r => (
                      <div key={r.id} className="flex gap-2.5">
                        <img src={r.userAvatar} alt="Reply Avatar" className="w-6 h-6 rounded-full object-cover" />
                        <div className="text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-zinc-900 dark:text-white">{r.userName}</span>
                            <span className="text-[10px] text-zinc-400">Just now</span>
                          </div>
                          <p className="text-zinc-700 dark:text-zinc-300 mt-0.5">{r.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

              </div>
            ))}
          </div>

        </div>

      </div>

      {/* Right Column: Recommended Videos Sidebar */}
      <div className="space-y-4">
        <h3 className="font-bold text-sm text-zinc-900 dark:text-white uppercase tracking-wider">
          Up Next
        </h3>
        <div className="space-y-3">
          {recommendedVideos.map(recVid => (
            <VideoCard key={recVid.id} video={recVid} layout="horizontal" />
          ))}
        </div>
      </div>

    </div>
  );
};
