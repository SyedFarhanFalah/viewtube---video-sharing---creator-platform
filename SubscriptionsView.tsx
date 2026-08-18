import React from 'react';
import { Tv, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { VideoCard } from '../components/VideoCard';
import { INITIAL_USERS } from '../data/mockData';

export const SubscriptionsView: React.FC = () => {
  const { subscriptions, videos, navigateToChannel } = useApp();

  const subscribedChannels = INITIAL_USERS.filter(u => subscriptions.includes(u.id));
  const feedVideos = videos.filter(v => subscriptions.includes(v.channelId));

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center gap-2">
        <Tv className="w-6 h-6 text-red-600" />
        <h1 className="font-extrabold text-2xl text-zinc-900 dark:text-white">Subscriptions</h1>
      </div>

      {/* Subscribed Channels Avatar Bar */}
      <div className="flex items-center gap-4 overflow-x-auto no-scrollbar py-2 border-b border-zinc-200 dark:border-zinc-800">
        {subscribedChannels.map(ch => (
          <button
            key={ch.id}
            onClick={() => navigateToChannel(ch.id)}
            className="flex flex-col items-center gap-1.5 min-w-[70px] group"
          >
            <img src={ch.avatar} alt="Avatar" className="w-12 h-12 rounded-full object-cover ring-2 ring-red-500 group-hover:scale-105 transition-transform" />
            <span className="text-[11px] font-semibold text-zinc-800 dark:text-zinc-200 truncate w-16 text-center">{ch.displayName}</span>
          </button>
        ))}
      </div>

      {/* Subscription Feed */}
      <h3 className="font-bold text-base text-zinc-900 dark:text-white">Latest Uploads</h3>
      {feedVideos.length === 0 ? (
        <p className="text-xs text-zinc-500 py-8 text-center">No recent videos from your subscriptions.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {feedVideos.map(v => (
            <VideoCard key={v.id} video={v} />
          ))}
        </div>
      )}
    </div>
  );
};
