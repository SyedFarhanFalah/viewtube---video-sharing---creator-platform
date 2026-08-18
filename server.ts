import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { 
  INITIAL_VIDEOS, 
  INITIAL_USERS, 
  INITIAL_COMMENTS, 
  INITIAL_PLAYLISTS, 
  INITIAL_NOTIFICATIONS, 
  INITIAL_COMMUNITY_POSTS 
} from './src/data/mockData';
import { Video, User, Comment, Playlist, Notification, CommunityPost } from './src/types';

const app = express();
const PORT = 3000;

// Enable JSON middleware with high limit for video/thumbnail data
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// In-memory data store for server REST API
let videos: Video[] = [...INITIAL_VIDEOS];
let users: User[] = [...INITIAL_USERS];
let comments: Comment[] = [...INITIAL_COMMENTS];
let playlists: Playlist[] = [...INITIAL_PLAYLISTS];
let notifications: Notification[] = [...INITIAL_NOTIFICATIONS];
let communityPosts: CommunityPost[] = [...INITIAL_COMMUNITY_POSTS];
let currentUser: User = users[0]; // Alex Developer

// Subscriptions record: userId -> Set of subscribed channelIds
const subscriptionsStore: Record<string, string[]> = {
  'user-current': ['user-codecraft', 'user-techvision', 'user-soundwave']
};

// Liked videos & Watch later records
const likedVideosStore: Record<string, string[]> = {
  'user-current': ['vid-1', 'vid-3', 'short-1']
};
const watchLaterStore: Record<string, string[]> = {
  'user-current': ['vid-2', 'vid-5']
};
const watchHistoryStore: Record<string, { videoId: string; watchedAt: string }[]> = {
  'user-current': [
    { videoId: 'vid-1', watchedAt: new Date(Date.now() - 3600000).toISOString() },
    { videoId: 'vid-4', watchedAt: new Date(Date.now() - 86400000).toISOString() }
  ]
};

// --- REST API ENDPOINTS ---

// Healthcheck
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// GET Current User
app.get('/api/users/current', (req, res) => {
  res.json(currentUser);
});

// UPDATE User profile
app.put('/api/users/current', (req, res) => {
  const updates = req.body;
  currentUser = { ...currentUser, ...updates };
  // Update in users array as well
  const index = users.findIndex(u => u.id === currentUser.id);
  if (index !== -1) users[index] = currentUser;
  res.json(currentUser);
});

// GET Channel details by ID
app.get('/api/channels/:id', (req, res) => {
  const user = users.find(u => u.id === req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'Channel not found' });
  }
  const channelVideos = videos.filter(v => v.channelId === user.id);
  const isSubscribed = (subscriptionsStore[currentUser.id] || []).includes(user.id);
  res.json({
    ...user,
    videos: channelVideos,
    isSubscribed
  });
});

// SUBSCRIBE / UNSUBSCRIBE
app.post('/api/channels/:id/subscribe', (req, res) => {
  const channelId = req.params.id;
  if (!subscriptionsStore[currentUser.id]) {
    subscriptionsStore[currentUser.id] = [];
  }
  const list = subscriptionsStore[currentUser.id];
  const index = list.indexOf(channelId);
  let isSubscribed = false;

  const targetChannel = users.find(u => u.id === channelId);

  if (index > -1) {
    list.splice(index, 1);
    if (targetChannel && targetChannel.subscribersCount > 0) {
      targetChannel.subscribersCount--;
    }
  } else {
    list.push(channelId);
    isSubscribed = true;
    if (targetChannel) {
      targetChannel.subscribersCount++;
    }
  }

  res.json({
    isSubscribed,
    subscribersCount: targetChannel ? targetChannel.subscribersCount : 0
  });
});

// GET All Videos (with filters, category, search, isShort)
app.get('/api/videos', (req, res) => {
  let result = [...videos];
  const { category, search, isShort, channelId, sort } = req.query;

  if (isShort !== undefined) {
    const wantShort = isShort === 'true';
    result = result.filter(v => Boolean(v.isShort) === wantShort);
  }

  if (category && category !== 'All') {
    result = result.filter(v => v.category.toLowerCase() === String(category).toLowerCase());
  }

  if (channelId) {
    result = result.filter(v => v.channelId === channelId);
  }

  if (search) {
    const q = String(search).toLowerCase();
    result = result.filter(v => 
      v.title.toLowerCase().includes(q) || 
      v.description.toLowerCase().includes(q) ||
      v.channelName.toLowerCase().includes(q) ||
      v.tags.some(t => t.toLowerCase().includes(q))
    );
  }

  if (sort === 'popular') {
    result.sort((a, b) => b.views - a.views);
  } else if (sort === 'oldest') {
    result.sort((a, b) => new Date(a.uploadDate).getTime() - new Date(b.uploadDate).getTime());
  } else {
    // default newest
    result.sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime());
  }

  res.json(result);
});

// GET Single Video by ID
app.get('/api/videos/:id', (req, res) => {
  const video = videos.find(v => v.id === req.params.id);
  if (!video) {
    return res.status(404).json({ error: 'Video not found' });
  }

  // Increment view count
  video.views++;

  // Record in watch history
  if (!watchHistoryStore[currentUser.id]) watchHistoryStore[currentUser.id] = [];
  watchHistoryStore[currentUser.id].unshift({
    videoId: video.id,
    watchedAt: new Date().toISOString()
  });

  const isLiked = (likedVideosStore[currentUser.id] || []).includes(video.id);
  const isSavedWatchLater = (watchLaterStore[currentUser.id] || []).includes(video.id);
  const isSubscribed = (subscriptionsStore[currentUser.id] || []).includes(video.channelId);

  res.json({
    ...video,
    userLiked: isLiked ? 'like' : null,
    isSavedWatchLater,
    isSubscribed
  });
});

// POST Upload / Create Video
app.post('/api/videos', (req, res) => {
  const { 
    title, 
    description, 
    videoUrl, 
    thumbnailUrl, 
    category, 
    tags, 
    visibility, 
    isShort, 
    isMonetized,
    duration 
  } = req.body;

  if (!title || !videoUrl) {
    return res.status(400).json({ error: 'Title and Video URL are required' });
  }

  const newVid: Video = {
    id: `vid-${Date.now()}`,
    title,
    description: description || '',
    videoUrl,
    thumbnailUrl: thumbnailUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    duration: Number(duration) || 120,
    views: 0,
    likesCount: 0,
    dislikesCount: 0,
    category: category || 'Coding',
    tags: Array.isArray(tags) ? tags : (tags ? String(tags).split(',').map(t => t.trim()) : ['Video']),
    visibility: visibility || 'public',
    channelId: currentUser.id,
    channelName: currentUser.displayName,
    channelAvatar: currentUser.avatar,
    channelVerified: currentUser.isVerified,
    uploadDate: new Date().toISOString(),
    isShort: Boolean(isShort),
    isMonetized: Boolean(isMonetized),
    commentsCount: 0,
    resolution: '1080p'
  };

  videos.unshift(newVid);

  // Notify subscribers
  const currentSubs = subscriptionsStore[currentUser.id] || [];
  users.forEach(u => {
    if (currentSubs.includes(u.id) || u.id === currentUser.id) {
      notifications.unshift({
        id: `notif-${Date.now()}-${Math.random()}`,
        userId: u.id,
        type: 'upload',
        title: `${currentUser.displayName} uploaded a new video`,
        message: newVid.title,
        link: `/watch?v=${newVid.id}`,
        read: false,
        createdAt: new Date().toISOString(),
        senderAvatar: currentUser.avatar
      });
    }
  });

  res.status(201).json(newVid);
});

// UPDATE Video Details (Studio)
app.put('/api/videos/:id', (req, res) => {
  const index = videos.findIndex(v => v.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Video not found' });
  }

  // Ensure owner or admin
  if (videos[index].channelId !== currentUser.id && currentUser.role !== 'admin') {
    return res.status(403).json({ error: 'Unauthorized to edit this video' });
  }

  videos[index] = { ...videos[index], ...req.body };
  res.json(videos[index]);
});

// DELETE Video
app.delete('/api/videos/:id', (req, res) => {
  const index = videos.findIndex(v => v.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Video not found' });
  }

  if (videos[index].channelId !== currentUser.id && currentUser.role !== 'admin') {
    return res.status(403).json({ error: 'Unauthorized to delete this video' });
  }

  videos.splice(index, 1);
  res.json({ message: 'Video deleted successfully' });
});

// LIKE / UNLIKE Video
app.post('/api/videos/:id/like', (req, res) => {
  const video = videos.find(v => v.id === req.params.id);
  if (!video) return res.status(404).json({ error: 'Video not found' });

  if (!likedVideosStore[currentUser.id]) likedVideosStore[currentUser.id] = [];
  const list = likedVideosStore[currentUser.id];
  const idx = list.indexOf(video.id);
  let isLiked = false;

  if (idx > -1) {
    list.splice(idx, 1);
    video.likesCount = Math.max(0, video.likesCount - 1);
  } else {
    list.push(video.id);
    video.likesCount++;
    isLiked = true;
  }

  res.json({ isLiked, likesCount: video.likesCount });
});

// WATCH LATER Toggle
app.post('/api/videos/:id/watch-later', (req, res) => {
  const videoId = req.params.id;
  if (!watchLaterStore[currentUser.id]) watchLaterStore[currentUser.id] = [];
  const list = watchLaterStore[currentUser.id];
  const idx = list.indexOf(videoId);
  let isSaved = false;

  if (idx > -1) {
    list.splice(idx, 1);
  } else {
    list.push(videoId);
    isSaved = true;
  }

  res.json({ isSaved });
});

// GET Comments for video
app.get('/api/comments/:videoId', (req, res) => {
  const videoComments = comments.filter(c => c.videoId === req.params.videoId);
  res.json(videoComments);
});

// POST New Comment or Reply
app.post('/api/comments', (req, res) => {
  const { videoId, text, parentId } = req.body;
  if (!text) return res.status(400).json({ error: 'Comment text is required' });

  const video = videos.find(v => v.id === videoId);
  if (video) video.commentsCount++;

  const newComment: Comment = {
    id: `comment-${Date.now()}`,
    videoId,
    userId: currentUser.id,
    userName: currentUser.displayName,
    userAvatar: currentUser.avatar,
    text,
    likesCount: 0,
    createdAt: new Date().toISOString(),
    repliesCount: 0,
    parentId: parentId || null
  };

  if (parentId) {
    const parent = comments.find(c => c.id === parentId);
    if (parent) {
      if (!parent.replies) parent.replies = [];
      parent.replies.push(newComment);
      parent.repliesCount++;
    }
  } else {
    comments.unshift(newComment);
  }

  res.status(201).json(newComment);
});

// LIKE / HEART / PIN / DELETE Comment
app.post('/api/comments/:id/like', (req, res) => {
  const findAndToggle = (items: Comment[]): boolean => {
    for (const c of items) {
      if (c.id === req.params.id) {
        if (c.userLiked) {
          c.likesCount = Math.max(0, c.likesCount - 1);
          c.userLiked = false;
        } else {
          c.likesCount++;
          c.userLiked = true;
        }
        return true;
      }
      if (c.replies && findAndToggle(c.replies)) return true;
    }
    return false;
  };

  findAndToggle(comments);
  res.json({ success: true });
});

app.post('/api/comments/:id/heart', (req, res) => {
  const comment = comments.find(c => c.id === req.params.id);
  if (comment) {
    comment.isHeartedByCreator = !comment.isHeartedByCreator;
  }
  res.json({ isHeartedByCreator: comment?.isHeartedByCreator });
});

app.post('/api/comments/:id/pin', (req, res) => {
  const comment = comments.find(c => c.id === req.params.id);
  if (comment) {
    comment.isPinned = !comment.isPinned;
  }
  res.json({ isPinned: comment?.isPinned });
});

app.delete('/api/comments/:id', (req, res) => {
  const index = comments.findIndex(c => c.id === req.params.id);
  if (index !== -1) {
    comments.splice(index, 1);
    return res.json({ message: 'Comment deleted' });
  }
  // Search in replies
  for (const parent of comments) {
    if (parent.replies) {
      const rIdx = parent.replies.findIndex(r => r.id === req.params.id);
      if (rIdx !== -1) {
        parent.replies.splice(rIdx, 1);
        parent.repliesCount = Math.max(0, parent.repliesCount - 1);
        return res.json({ message: 'Reply deleted' });
      }
    }
  }
  res.status(404).json({ error: 'Comment not found' });
});

// PLAYLISTS API
app.get('/api/playlists', (req, res) => {
  const userPlaylists = playlists.filter(p => p.userId === currentUser.id || !p.isPrivate);
  res.json(userPlaylists);
});

app.post('/api/playlists', (req, res) => {
  const { name, description, isPrivate } = req.body;
  if (!name) return res.status(400).json({ error: 'Playlist name required' });

  const newPlaylist: Playlist = {
    id: `playlist-${Date.now()}`,
    name,
    description: description || '',
    userId: currentUser.id,
    isPrivate: Boolean(isPrivate),
    videosCount: 0,
    videoIds: [],
    updatedAt: new Date().toISOString(),
    thumbnailUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80'
  };

  playlists.unshift(newPlaylist);
  res.status(201).json(newPlaylist);
});

app.post('/api/playlists/:id/video', (req, res) => {
  const playlist = playlists.find(p => p.id === req.params.id);
  const { videoId } = req.body;
  if (!playlist) return res.status(404).json({ error: 'Playlist not found' });

  if (!playlist.videoIds.includes(videoId)) {
    playlist.videoIds.push(videoId);
    playlist.videosCount = playlist.videoIds.length;
    const addedVideo = videos.find(v => v.id === videoId);
    if (addedVideo) playlist.thumbnailUrl = addedVideo.thumbnailUrl;
  }
  res.json(playlist);
});

// NOTIFICATIONS API
app.get('/api/notifications', (req, res) => {
  const myNotifs = notifications.filter(n => n.userId === currentUser.id);
  res.json(myNotifs);
});

app.post('/api/notifications/read-all', (req, res) => {
  notifications.forEach(n => {
    if (n.userId === currentUser.id) n.read = true;
  });
  res.json({ success: true });
});

// SEARCH AUTOCOMPLETE SUGGESTIONS API
app.get('/api/search/suggestions', (req, res) => {
  const q = String(req.query.q || '').toLowerCase();
  if (!q) return res.json([]);

  const suggestions = new Set<string>();
  videos.forEach(v => {
    if (v.title.toLowerCase().includes(q)) suggestions.add(v.title);
    if (v.category.toLowerCase().includes(q)) suggestions.add(v.category);
    v.tags.forEach(t => {
      if (t.toLowerCase().includes(q)) suggestions.add(t);
    });
  });

  res.json(Array.from(suggestions).slice(0, 8));
});

// STUDIO ANALYTICS API
app.get('/api/studio/analytics', (req, res) => {
  const myVideos = videos.filter(v => v.channelId === currentUser.id);
  const totalViews = myVideos.reduce((sum, v) => sum + v.views, 0);
  const totalWatchTimeHours = Math.round(totalViews * 0.12);
  const estimatedEarnings = Number((totalViews * 0.0035).toFixed(2));

  res.json({
    totalViews,
    totalWatchTimeHours,
    subscriberCount: currentUser.subscribersCount,
    estimatedEarnings,
    viewsOverTime: [
      { date: 'Mon', views: Math.round(totalViews * 0.1) },
      { date: 'Tue', views: Math.round(totalViews * 0.15) },
      { date: 'Wed', views: Math.round(totalViews * 0.2) },
      { date: 'Thu', views: Math.round(totalViews * 0.18) },
      { date: 'Fri', views: Math.round(totalViews * 0.25) },
      { date: 'Sat', views: Math.round(totalViews * 0.3) },
      { date: 'Sun', views: Math.round(totalViews * 0.22) }
    ]
  });
});

// ADMIN PANEL API
app.get('/api/admin/stats', (req, res) => {
  if (currentUser.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  res.json({
    totalUsers: users.length,
    totalVideos: videos.length,
    totalViews: videos.reduce((acc, v) => acc + v.views, 0),
    flaggedContentCount: 2,
    usersList: users,
    videosList: videos
  });
});

app.post('/api/admin/ban', (req, res) => {
  if (currentUser.role !== 'admin') return res.status(403).json({ error: 'Admin required' });
  const { userId, ban } = req.body;
  const target = users.find(u => u.id === userId);
  if (target) {
    target.isBanned = Boolean(ban);
  }
  res.json({ success: true, user: target });
});

app.post('/api/admin/verify', (req, res) => {
  if (currentUser.role !== 'admin') return res.status(403).json({ error: 'Admin required' });
  const { userId, verify } = req.body;
  const target = users.find(u => u.id === userId);
  if (target) {
    target.isVerified = Boolean(verify);
  }
  res.json({ success: true, user: target });
});

// AUTH MOCK
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  // If email matches user or default login
  const foundUser = users.find(u => u.username === email || u.handle === email) || users[0];
  currentUser = foundUser;
  res.json({ token: 'jwt-mock-token-xyz', user: currentUser });
});

app.post('/api/auth/signup', (req, res) => {
  const { username, displayName, email } = req.body;
  const newUser: User = {
    id: `user-${Date.now()}`,
    username: username || 'new_creator',
    handle: `@${username || 'new_creator'}`,
    displayName: displayName || 'New Creator',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80',
    banner: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
    bio: 'Welcome to my ViewTube channel!',
    subscribersCount: 0,
    isVerified: false,
    joinedDate: new Date().toISOString().split('T')[0],
    country: 'United States',
    darkTheme: true,
    role: 'creator'
  };
  users.push(newUser);
  currentUser = newUser;
  res.status(201).json({ token: 'jwt-mock-token-signup', user: currentUser });
});

// --- VITE / SERVING CONFIG ---
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ViewTube Server active on http://localhost:${PORT}`);
  });
}

startServer();
