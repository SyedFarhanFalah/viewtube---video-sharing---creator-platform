import React from 'react';
import { useApp } from '../context/AppContext';
import { VideoCard } from '../components/VideoCard';
import { Flame, Sparkles, Compass, Server, Zap } from 'lucide-react';

export const HomeView: React.FC = () => {
  const { 
    videos, 
    categories, 
    selectedCategory, 
    setSelectedCategory, 
    searchQuery,
    setSearchQuery,
    navigateToWatch,
    isLoadingLiveData,
    activeDataSource,
    fetchLiveData
  } = useApp();

  const handleCategoryClick = (cat: string) => {
    setSelectedCategory(cat);
    if (cat === 'All') {
      if (searchQuery) {
        fetchLiveData(searchQuery);
      } else {
        fetchLiveData();
      }
    } else if (cat === 'Shorts') {
      fetchLiveData('Shorts');
    } else {
      fetchLiveData(cat);
    }
  };

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    fetchLiveData();
  };

  // Filter videos by category and search query
  const filteredVideos = videos.filter(video => {
    // Exclude shorts from home grid unless shorts category selected
    if (selectedCategory === 'Shorts') {
      return video.isShort;
    } else {
      if (video.isShort) return false;
    }

    const matchesCategory = selectedCategory === 'All' || 
      video.category.toLowerCase().includes(selectedCategory.toLowerCase()) ||
      selectedCategory.toLowerCase().includes(video.category.toLowerCase());
    
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = !query || 
      video.title.toLowerCase().includes(query) ||
      video.description.toLowerCase().includes(query) ||
      video.channelName.toLowerCase().includes(query) ||
      video.tags.some(t => t.toLowerCase().includes(query));

    return matchesCategory && matchesSearch;
  });

  const spotlightVideo = videos.find(v => !v.isShort);

  return (
    <div className="space-y-6 pb-12">
      
      {/* Category Pills Horizontal Bar */}
      <div className="sticky top-14 z-20 bg-white/95 dark:bg-zinc-950/95 backdrop-blur py-3 px-1 border-b border-zinc-100 dark:border-zinc-800/80 -mx-3 sm:-mx-6 px-3 sm:px-6 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => handleCategoryClick(cat)}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat 
                  ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-md' 
                  : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-[10px] font-bold text-zinc-600 dark:text-zinc-300">
          <Server className="w-3 h-3 text-red-500" />
          <span>Source: {activeDataSource === 'youtube' ? 'YouTube API v3' : activeDataSource === 'piped' ? 'Adless Piped Stream' : 'Local Metadata'}</span>
        </div>
      </div>

      {/* Featured Banner / Spotlight (Shown when on 'All' category and no search) */}
      {selectedCategory === 'All' && !searchQuery && spotlightVideo && !isLoadingLiveData && (
        <div 
          onClick={() => navigateToWatch(spotlightVideo.id)}
          className="relative w-full rounded-3xl overflow-hidden bg-gradient-to-r from-zinc-900 via-zinc-800 to-red-950 p-6 sm:p-8 text-white shadow-xl cursor-pointer group hover:opacity-95 transition-all"
        >
          <div className="relative z-10 max-w-xl space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/80 backdrop-blur text-white text-[10px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              <span>Featured Spotlight</span>
            </div>
            <h2 className="text-xl sm:text-3xl font-extrabold line-clamp-2 leading-tight group-hover:text-red-400 transition-colors">
              {spotlightVideo.title}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 line-clamp-2">
              {spotlightVideo.description}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <img src={spotlightVideo.channelAvatar} alt="Channel" className="w-8 h-8 rounded-full object-cover" />
              <span className="text-xs font-semibold text-zinc-200">{spotlightVideo.channelName}</span>
              <span className="text-xs text-zinc-400">• {(spotlightVideo.views / 1000).toFixed(1)}K views</span>
            </div>
          </div>

          <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-20 group-hover:opacity-30 transition-opacity hidden sm:block">
            <img src={spotlightVideo.thumbnailUrl} alt="Thumbnail" className="w-full h-full object-cover" />
          </div>
        </div>
      )}

      {/* Skeleton Loaders during Live Data Fetch */}
      {isLoadingLiveData ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8 animate-pulse">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-video w-full rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
              <div className="flex gap-3">
                <div className="w-9 h-9 rounded-full bg-zinc-200 dark:bg-zinc-800 flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-5/6" />
                  <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filteredVideos.length === 0 ? (
        <div className="text-center py-16 space-y-3">
          <div className="w-16 h-16 mx-auto rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400">
            <Compass className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-lg text-zinc-800 dark:text-zinc-200">No videos found</h3>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            Try searching for another topic or switch category filters.
          </p>
          <button 
            onClick={handleResetFilters}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold transition-colors shadow-md"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
          {filteredVideos.map(video => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      )}

    </div>
  );
};
