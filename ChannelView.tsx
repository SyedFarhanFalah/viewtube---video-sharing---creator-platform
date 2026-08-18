import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Bell, 
  Search, 
  Globe, 
  Calendar, 
  Video as VideoIcon, 
  Film, 
  ListVideo, 
  MessageSquare, 
  Info, 
  ThumbsUp, 
  Share2, 
  Plus 
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { VideoCard } from '../components/VideoCard';
import { INITIAL_USERS, INITIAL_COMMUNITY_POSTS } from '../data/mockData';
import { CommunityPost } from '../types';

export const ChannelView: React.FC = () => {
  const { 
    selectedChannelId, 
    videos, 
    subscriptions, 
    toggleSubscription, 
    currentUser, 
    navigateToWatch, 
    openShareModal, 
    addToast 
  } = useApp();

  const [activeTab, setActiveTab] = useState<'home' | 'videos' | 'shorts' | 'playlists' | 'community' | 'about'>('home');
  const [channelSearch, setChannelSearch] = useState('');
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(INITIAL_COMMUNITY_POSTS);
  const [newPostContent, setNewPostContent] = useState('');

  const channel = INITIAL_USERS.find(u => u.id === selectedChannelId) || currentUser;
  const channelVideos = videos.filter(v => v.channelId === channel.id);
  const regularVideos = channelVideos.filter(v => !v.isShort);
  const shortVideos = channelVideos.filter(v => v.isShort);

  const isSubscribed = subscriptions.includes(channel.id);

  const handleVotePoll = (postId: string, optionId: string) => {
    setCommunityPosts(prev => prev.map(p => {
      if (p.id === postId && p.pollOptions) {
        return {
          ...p,
          userVotedOptionId: optionId,
          pollOptions: p.pollOptions.map(opt => opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt)
        };
      }
      return p;
    }));
    addToast('Vote submitted!', 'success');
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    const newPost: CommunityPost = {
      id: `post-${Date.now()}`,
      channelId: channel.id,
      channelName: channel.displayName,
      channelAvatar: channel.avatar,
      content: newPostContent.trim(),
      likesCount: 0,
      commentsCount: 0,
      createdAt: new Date().toISOString()
    };

    setCommunityPosts(prev => [newPost, ...prev]);
    setNewPostContent('');
    addToast('Community post published!', 'success');
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Channel Banner */}
      <div className="relative w-full h-36 sm:h-56 rounded-3xl overflow-hidden bg-gradient-to-r from-red-900 via-zinc-800 to-indigo-950 shadow-xl">
        <img src={channel.banner} alt="Banner" className="w-full h-full object-cover opacity-80" />
      </div>

      {/* Channel Profile Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-2 sm:px-4">
        
        <div className="flex items-center gap-4">
          <img 
            src={channel.avatar} 
            alt={channel.displayName} 
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover ring-4 ring-white dark:ring-zinc-900 shadow-xl -mt-10 sm:-mt-12 bg-white"
          />

          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <h1 className="font-extrabold text-xl sm:text-2xl text-zinc-900 dark:text-white">
                {channel.displayName}
              </h1>
              {channel.isVerified && <CheckCircle2 className="w-5 h-5 text-blue-500 flex-shrink-0" />}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              <span>{channel.handle}</span>
              <span>•</span>
              <span>{(channel.subscribersCount / 1000).toFixed(1)}K subscribers</span>
              <span>•</span>
              <span>{channelVideos.length} videos</span>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-300 line-clamp-1 max-w-lg">
              {channel.bio}
            </p>
          </div>
        </div>

        {/* Subscribe Button */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => toggleSubscription(channel.id)}
            className={`flex-1 sm:flex-none px-6 py-2.5 rounded-full font-bold text-xs shadow-md transition-all ${
              isSubscribed 
                ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200' 
                : 'bg-red-600 hover:bg-red-700 text-white shadow-red-500/20'
            }`}
          >
            {isSubscribed ? 'Subscribed' : 'Subscribe'}
          </button>
        </div>

      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-zinc-200 dark:border-zinc-800 text-xs sm:text-sm font-semibold overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('home')}
          className={`px-5 py-3 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'home' ? 'border-red-600 text-red-600 dark:text-red-400' : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
          }`}
        >
          Home
        </button>
        <button
          onClick={() => setActiveTab('videos')}
          className={`px-5 py-3 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'videos' ? 'border-red-600 text-red-600 dark:text-red-400' : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
          }`}
        >
          Videos ({regularVideos.length})
        </button>
        <button
          onClick={() => setActiveTab('shorts')}
          className={`px-5 py-3 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'shorts' ? 'border-red-600 text-red-600 dark:text-red-400' : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
          }`}
        >
          Shorts ({shortVideos.length})
        </button>
        <button
          onClick={() => setActiveTab('community')}
          className={`px-5 py-3 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'community' ? 'border-red-600 text-red-600 dark:text-red-400' : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
          }`}
        >
          Community
        </button>
        <button
          onClick={() => setActiveTab('about')}
          className={`px-5 py-3 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'about' ? 'border-red-600 text-red-600 dark:text-red-400' : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
          }`}
        >
          About
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'home' && (
        <div className="space-y-6">
          {/* Featured Header Video if exists */}
          {regularVideos.length > 0 && (
            <div 
              onClick={() => navigateToWatch(regularVideos[0].id)}
              className="flex flex-col md:flex-row gap-4 p-4 rounded-3xl bg-zinc-100 dark:bg-zinc-800/60 cursor-pointer hover:bg-zinc-200/80 dark:hover:bg-zinc-800 transition-colors"
            >
              <div className="w-full md:w-80 aspect-video rounded-2xl overflow-hidden bg-black flex-shrink-0">
                <img src={regularVideos[0].thumbnailUrl} alt="Thumbnail" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 space-y-2 py-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400">Featured Upload</span>
                <h3 className="font-bold text-base text-zinc-900 dark:text-white">{regularVideos[0].title}</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-3">{regularVideos[0].description}</p>
              </div>
            </div>
          )}

          <h3 className="font-bold text-base text-zinc-900 dark:text-white">Recent Uploads</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {regularVideos.map(v => (
              <VideoCard key={v.id} video={v} />
            ))}
          </div>
        </div>
      )}

      {activeTab === 'videos' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {regularVideos.map(v => (
            <VideoCard key={v.id} video={v} />
          ))}
        </div>
      )}

      {activeTab === 'shorts' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {shortVideos.map(sv => (
            <div key={sv.id} onClick={() => navigateToWatch(sv.id)} className="aspect-[9/16] rounded-2xl overflow-hidden bg-black relative group cursor-pointer">
              <img src={sv.thumbnailUrl} alt="Short" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent p-3 flex flex-col justify-end text-white">
                <p className="font-bold text-xs line-clamp-2">{sv.title}</p>
                <span className="text-[10px] text-zinc-300 mt-0.5">{sv.views} views</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'community' && (
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Post creator form if owner */}
          {channel.id === currentUser.id && (
            <form onSubmit={handleCreatePost} className="p-4 bg-zinc-100 dark:bg-zinc-800 rounded-2xl space-y-3">
              <textarea
                rows={2}
                placeholder="Post an update or poll to your channel subscribers..."
                value={newPostContent}
                onChange={e => setNewPostContent(e.target.value)}
                className="w-full bg-transparent text-xs text-zinc-900 dark:text-white focus:outline-none"
              />
              <div className="flex justify-end">
                <button type="submit" className="px-4 py-1.5 bg-red-600 text-white text-xs font-semibold rounded-xl">
                  Post
                </button>
              </div>
            </form>
          )}

          {/* Community Feed */}
          {communityPosts.map(post => (
            <div key={post.id} className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl space-y-3 shadow-md">
              <div className="flex items-center gap-3">
                <img src={post.channelAvatar} alt="Avatar" className="w-9 h-9 rounded-full object-cover" />
                <div>
                  <span className="font-bold text-xs text-zinc-900 dark:text-white">{post.channelName}</span>
                  <span className="text-[10px] text-zinc-400 block">{new Date(post.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <p className="text-xs text-zinc-800 dark:text-zinc-200">{post.content}</p>

              {/* Poll Options */}
              {post.pollOptions && (
                <div className="space-y-2 pt-2">
                  {post.pollOptions.map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => handleVotePoll(post.id, opt.id)}
                      className={`w-full p-2.5 rounded-xl border text-left text-xs font-medium flex justify-between items-center ${
                        post.userVotedOptionId === opt.id ? 'border-red-500 bg-red-50/50 dark:bg-red-950/20 font-bold' : 'border-zinc-200 dark:border-zinc-800'
                      }`}
                    >
                      <span>{opt.text}</span>
                      <span className="text-[11px] text-zinc-400">{opt.votes} votes</span>
                    </button>
                  ))}
                </div>
              )}

              {post.image && (
                <div className="rounded-2xl overflow-hidden max-h-80 bg-black">
                  <img src={post.image} alt="Attachment" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {activeTab === 'about' && (
        <div className="max-w-2xl space-y-6 text-xs text-zinc-700 dark:text-zinc-300">
          <div className="p-6 bg-zinc-100 dark:bg-zinc-800/60 rounded-3xl space-y-3">
            <h3 className="font-bold text-sm text-zinc-900 dark:text-white">Description</h3>
            <p className="leading-relaxed whitespace-pre-line">{channel.bio}</p>
          </div>

          <div className="p-6 bg-zinc-100 dark:bg-zinc-800/60 rounded-3xl space-y-3">
            <h3 className="font-bold text-sm text-zinc-900 dark:text-white">Stats & Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-zinc-400 block">Location</span>
                <span className="font-semibold text-zinc-900 dark:text-white">{channel.country}</span>
              </div>
              <div>
                <span className="text-zinc-400 block">Joined</span>
                <span className="font-semibold text-zinc-900 dark:text-white">{channel.joinedDate}</span>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
