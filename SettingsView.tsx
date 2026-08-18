import React, { useState } from 'react';
import { Settings, User, Moon, Sun, Bell, Shield, Download, Trash2, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SettingsView: React.FC = () => {
  const { currentUser, setCurrentUser, addToast } = useApp();

  const [displayName, setDisplayName] = useState(currentUser.displayName);
  const [handle, setHandle] = useState(currentUser.handle);
  const [bio, setBio] = useState(currentUser.bio);
  const [country, setCountry] = useState(currentUser.country);
  const [avatar, setAvatar] = useState(currentUser.avatar);

  const [autoplay, setAutoplay] = useState(true);
  const [subtitles, setSubtitles] = useState(false);
  const [emailNotifs, setEmailNotifs] = useState(true);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentUser(prev => ({
      ...prev,
      displayName,
      handle,
      bio,
      country,
      avatar
    }));
    addToast('Profile settings saved successfully!', 'success');
  };

  const toggleTheme = () => {
    setCurrentUser(prev => ({ ...prev, darkTheme: !prev.darkTheme }));
    addToast('Theme preference updated', 'info');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12">
      
      <div className="flex items-center gap-2">
        <Settings className="w-6 h-6 text-red-600" />
        <h1 className="font-extrabold text-2xl text-zinc-900 dark:text-white">Account Settings</h1>
      </div>

      {/* Profile Settings */}
      <form onSubmit={handleSaveProfile} className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-md space-y-4">
        <h3 className="font-bold text-base text-zinc-900 dark:text-white flex items-center gap-2">
          <User className="w-4 h-4 text-red-600" />
          <span>Channel & Profile Details</span>
        </h3>

        <div className="flex items-center gap-4">
          <img src={avatar} alt="Avatar" className="w-16 h-16 rounded-full object-cover ring-2 ring-red-500" />
          <div className="flex-1">
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Avatar Image URL</label>
            <input 
              type="text" 
              value={avatar}
              onChange={e => setAvatar(e.target.value)}
              className="w-full bg-zinc-100 dark:bg-zinc-800 px-3 py-2 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Display Name</label>
            <input 
              type="text" 
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              className="w-full bg-zinc-100 dark:bg-zinc-800 px-3 py-2 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Channel Handle</label>
            <input 
              type="text" 
              value={handle}
              onChange={e => setHandle(e.target.value)}
              className="w-full bg-zinc-100 dark:bg-zinc-800 px-3 py-2 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Channel Bio</label>
          <textarea 
            rows={3}
            value={bio}
            onChange={e => setBio(e.target.value)}
            className="w-full bg-zinc-100 dark:bg-zinc-800 px-3 py-2 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Country / Region</label>
          <input 
            type="text" 
            value={country}
            onChange={e => setCountry(e.target.value)}
            className="w-full bg-zinc-100 dark:bg-zinc-800 px-3 py-2 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button type="submit" className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl">
            Save Profile
          </button>
        </div>
      </form>

      {/* Preferences & Playback */}
      <div className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-md space-y-4">
        <h3 className="font-bold text-base text-zinc-900 dark:text-white">Appearance & Playback Preferences</h3>

        <div className="flex items-center justify-between py-2 border-b border-zinc-100 dark:border-zinc-800">
          <div>
            <span className="font-semibold text-xs text-zinc-900 dark:text-white block">Theme Mode</span>
            <span className="text-[11px] text-zinc-400">Switch between dark and light UI themes</span>
          </div>
          <button
            onClick={toggleTheme}
            className="px-4 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2"
          >
            {currentUser.darkTheme ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-500" />}
            <span>{currentUser.darkTheme ? 'Dark Mode' : 'Light Mode'}</span>
          </button>
        </div>

        <div className="flex items-center justify-between py-2">
          <div>
            <span className="font-semibold text-xs text-zinc-900 dark:text-white block">Autoplay Next Video</span>
            <span className="text-[11px] text-zinc-400">Automatically play recommended video when current video ends</span>
          </div>
          <input 
            type="checkbox" 
            checked={autoplay} 
            onChange={e => setAutoplay(e.target.checked)}
            className="w-5 h-5 accent-red-600 rounded"
          />
        </div>
      </div>

    </div>
  );
};
