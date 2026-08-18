import React, { useState, useRef } from 'react';
import { X, Upload, Video as VideoIcon, CheckCircle2, Film, Sparkles, Image as ImageIcon } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Video } from '../types';

export const UploadModal: React.FC = () => {
  const { isUploadModalOpen, setIsUploadModalOpen, currentUser, setVideos, addToast, CATEGORIES } = useApp();

  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string>('');
  const [thumbnailPreviewUrl, setThumbnailPreviewUrl] = useState<string>('');

  // Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Coding');
  const [tagsInput, setTagsInput] = useState('react, webdev, tutorial');
  const [visibility, setVisibility] = useState<'public' | 'private' | 'unlisted'>('public');
  const [isShort, setIsShort] = useState(false);
  const [isMonetized, setIsMonetized] = useState(true);

  // Upload progress state
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isUploadModalOpen) return null;

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('video/')) {
      addToast('Please upload a valid MP4 or video file', 'error');
      return;
    }

    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setVideoPreviewUrl(url);

    // Auto-generate title from file name
    const rawName = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
    setTitle(rawName.charAt(0).toUpperCase() + rawName.slice(1));

    // Default thumbnail
    setThumbnailPreviewUrl('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80');
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      addToast('Please enter a video title', 'error');
      return;
    }

    setIsUploading(true);
    setUploadProgress(10);

    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          finishUpload();
          return 100;
        }
        return prev + 20;
      });
    }, 300);
  };

  const finishUpload = () => {
    const newVideo: Video = {
      id: `vid-${Date.now()}`,
      title,
      description: description || 'No description provided.',
      videoUrl: videoPreviewUrl || 'https://vjs.zencdn.net/v/oceans.mp4',
      thumbnailUrl: thumbnailPreviewUrl || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
      duration: 320,
      views: 1,
      likesCount: 0,
      dislikesCount: 0,
      category,
      tags: tagsInput.split(',').map(t => t.trim()).filter(Boolean),
      visibility,
      channelId: currentUser.id,
      channelName: currentUser.displayName,
      channelAvatar: currentUser.avatar,
      channelVerified: currentUser.isVerified,
      uploadDate: new Date().toISOString(),
      isShort,
      isMonetized,
      commentsCount: 0,
      resolution: '1080p'
    };

    setVideos(prev => [newVideo, ...prev]);
    setIsUploading(false);
    setIsUploadModalOpen(false);
    addToast('Video uploaded and published successfully!', 'success');

    // Reset state
    setSelectedFile(null);
    setVideoPreviewUrl('');
    setTitle('');
    setDescription('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 relative">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800 mb-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-red-600 text-white flex items-center justify-center">
              <Upload className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-lg text-zinc-900 dark:text-white">Upload Video to ViewTube</h3>
          </div>
          <button 
            onClick={() => setIsUploadModalOpen(false)}
            className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drag & Drop File Selector */}
        {!selectedFile ? (
          <div 
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-3xl p-10 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3 ${
              dragActive 
                ? 'border-red-500 bg-red-50/50 dark:bg-red-950/20' 
                : 'border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 hover:border-red-500'
            }`}
          >
            <input 
              ref={fileInputRef}
              type="file" 
              accept="video/mp4,video/webm,video/mov" 
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="w-16 h-16 rounded-2xl bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center justify-center">
              <VideoIcon className="w-8 h-8" />
            </div>
            <div>
              <p className="font-bold text-base text-zinc-900 dark:text-white">Drag and drop video files to upload</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">MP4, WEBM, MOV, or AVI up to 10GB</p>
            </div>
            <button 
              type="button"
              className="mt-2 px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-xl transition-colors shadow-md shadow-red-500/20"
            >
              Select File
            </button>
          </div>
        ) : (
          /* Video Details Form */
          <form onSubmit={handleUploadSubmit} className="space-y-5">
            
            {/* Progress Bar if uploading */}
            {isUploading && (
              <div className="p-4 bg-zinc-100 dark:bg-zinc-800 rounded-2xl space-y-2">
                <div className="flex justify-between text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  <span>Uploading video...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full h-2 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-red-600 transition-all duration-300" 
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Video Preview Box */}
            <div className="flex gap-4 p-3 bg-zinc-100 dark:bg-zinc-800/80 rounded-2xl border border-zinc-200 dark:border-zinc-700">
              <div className="w-36 aspect-video bg-black rounded-xl overflow-hidden flex-shrink-0">
                <video src={videoPreviewUrl} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0 flex flex-col justify-center">
                <p className="text-xs font-semibold text-zinc-900 dark:text-white truncate">{selectedFile.name}</p>
                <p className="text-[11px] text-zinc-500">{(selectedFile.size / (1024 * 1024)).toFixed(1)} MB</p>
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  className="text-xs text-red-600 dark:text-red-400 font-medium text-left mt-1 hover:underline"
                >
                  Change file
                </button>
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                Video Title <span className="text-red-500">*</span>
              </label>
              <input 
                type="text" 
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Add a title that describes your video..." 
                className="w-full bg-zinc-100 dark:bg-zinc-800 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">Description</label>
              <textarea 
                rows={3}
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Tell viewers about your video..." 
                className="w-full bg-zinc-100 dark:bg-zinc-800 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
              />
            </div>

            {/* Category & Tags */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">Category</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full bg-zinc-100 dark:bg-zinc-800 px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                >
                  {CATEGORIES.filter(c => c !== 'All').map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">Tags (Comma separated)</label>
                <input 
                  type="text" 
                  value={tagsInput}
                  onChange={e => setTagsInput(e.target.value)}
                  placeholder="react, coding, webdev"
                  className="w-full bg-zinc-100 dark:bg-zinc-800 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            {/* Toggles */}
            <div className="flex flex-wrap gap-4 pt-2 border-t border-zinc-200 dark:border-zinc-800 text-xs">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={isShort} 
                  onChange={e => setIsShort(e.target.checked)}
                  className="w-4 h-4 accent-red-600 rounded"
                />
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">Publish as Short Reel</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={isMonetized} 
                  onChange={e => setIsMonetized(e.target.checked)}
                  className="w-4 h-4 accent-red-600 rounded"
                />
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">Enable Monetization</span>
              </label>
            </div>

            {/* Visibility choices */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-2">Visibility</label>
              <div className="grid grid-cols-3 gap-3 text-xs">
                {(['public', 'unlisted', 'private'] as const).map(vis => (
                  <button
                    key={vis}
                    type="button"
                    onClick={() => setVisibility(vis)}
                    className={`py-2 px-3 rounded-xl border capitalize font-semibold transition-colors ${
                      visibility === vis 
                        ? 'border-red-500 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400' 
                        : 'border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {vis}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit button */}
            <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setIsUploadModalOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUploading}
                className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs shadow-md shadow-red-500/20"
              >
                {isUploading ? 'Publishing...' : 'Publish Video'}
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};
