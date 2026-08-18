import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Users, 
  Video as VideoIcon, 
  Eye, 
  CheckCircle2, 
  Ban, 
  Trash2, 
  Send, 
  Megaphone,
  UserCheck
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INITIAL_USERS } from '../data/mockData';

export const AdminView: React.FC = () => {
  const { 
    currentUser, 
    videos, 
    setVideos, 
    setNotifications, 
    addToast 
  } = useApp();

  const [usersList, setUsersList] = useState(INITIAL_USERS);
  const [announcement, setAnnouncement] = useState('');

  if (currentUser.role !== 'admin') {
    return (
      <div className="p-12 text-center text-red-500 font-bold">
        Access Denied. Administrator credentials required.
      </div>
    );
  }

  const toggleVerify = (userId: string) => {
    setUsersList(prev => prev.map(u => {
      if (u.id === userId) {
        const updated = !u.isVerified;
        addToast(`${u.displayName} verified status set to ${updated}`, 'info');
        return { ...u, isVerified: updated };
      }
      return u;
    }));
  };

  const toggleBan = (userId: string) => {
    setUsersList(prev => prev.map(u => {
      if (u.id === userId) {
        const updated = !u.isBanned;
        addToast(`${u.displayName} ban status set to ${updated}`, 'warning');
        return { ...u, isBanned: updated };
      }
      return u;
    }));
  };

  const handleDeleteVideo = (videoId: string) => {
    setVideos(prev => prev.filter(v => v.id !== videoId));
    addToast('Video removed by Admin Moderation', 'info');
  };

  const handleSendAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcement.trim()) return;

    usersList.forEach(u => {
      setNotifications(prev => [
        {
          id: `notif-admin-${Date.now()}-${Math.random()}`,
          userId: u.id,
          type: 'system',
          title: 'System Announcement',
          message: announcement.trim(),
          read: false,
          createdAt: new Date().toISOString()
        },
        ...prev
      ]);
    });

    addToast('Global System Announcement broadcasted to all users!', 'success');
    setAnnouncement('');
  };

  return (
    <div className="space-y-8 pb-12">
      
      {/* Header */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-amber-900 via-zinc-900 to-zinc-950 text-white shadow-2xl space-y-1">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-amber-500" />
          <h1 className="font-extrabold text-2xl">Platform Admin Control Panel</h1>
        </div>
        <p className="text-xs text-zinc-300">
          User moderation, verification control, content review, and platform announcements.
        </p>
      </div>

      {/* Broadcast Announcement */}
      <div className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-md space-y-3">
        <h3 className="font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
          <Megaphone className="w-4 h-4 text-amber-500" />
          <span>Broadcast System Announcement</span>
        </h3>
        <form onSubmit={handleSendAnnouncement} className="flex gap-3">
          <input 
            type="text" 
            placeholder="Type platform update or maintenance notification..."
            value={announcement}
            onChange={e => setAnnouncement(e.target.value)}
            className="flex-1 bg-zinc-100 dark:bg-zinc-800 px-4 py-2.5 rounded-2xl text-xs text-zinc-900 dark:text-white focus:outline-none"
          />
          <button type="submit" className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-2xl flex items-center gap-2">
            <Send className="w-4 h-4" />
            <span>Broadcast</span>
          </button>
        </form>
      </div>

      {/* User Management Table */}
      <div className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-xl space-y-4">
        <h3 className="font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
          <Users className="w-4 h-4 text-blue-500" />
          <span>User Accounts & Permissions</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-700 dark:text-zinc-300">
            <thead className="bg-zinc-50 dark:bg-zinc-800/50 uppercase font-bold text-[10px] text-zinc-400 border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th className="p-3">User</th>
                <th className="p-3">Role</th>
                <th className="p-3">Subscribers</th>
                <th className="p-3">Verified Status</th>
                <th className="p-3">Account Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {usersList.map(u => (
                <tr key={u.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                  <td className="p-3 flex items-center gap-2.5">
                    <img src={u.avatar} alt="Avatar" className="w-7 h-7 rounded-full object-cover" />
                    <div>
                      <span className="font-bold text-zinc-900 dark:text-white block">{u.displayName}</span>
                      <span className="text-[10px] text-zinc-400">{u.handle}</span>
                    </div>
                  </td>
                  <td className="p-3 capitalize font-semibold">{u.role}</td>
                  <td className="p-3">{u.subscribersCount}</td>
                  <td className="p-3">
                    {u.isVerified ? (
                      <span className="inline-flex items-center gap-1 text-blue-500 font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                      </span>
                    ) : (
                      <span className="text-zinc-400">Standard</span>
                    )}
                  </td>
                  <td className="p-3">
                    {u.isBanned ? (
                      <span className="text-red-500 font-bold">Banned</span>
                    ) : (
                      <span className="text-emerald-500 font-bold">Active</span>
                    )}
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <button 
                      onClick={() => toggleVerify(u.id)}
                      className="px-3 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 font-semibold"
                    >
                      {u.isVerified ? 'Unverify' : 'Verify Badge'}
                    </button>
                    <button 
                      onClick={() => toggleBan(u.id)}
                      className={`px-3 py-1 rounded-lg font-semibold ${
                        u.isBanned ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600' : 'bg-red-50 dark:bg-red-950/40 text-red-600'
                      }`}
                    >
                      {u.isBanned ? 'Unban' : 'Ban User'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
