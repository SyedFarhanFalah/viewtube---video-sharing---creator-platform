export type VideoVisibility = 'public' | 'private' | 'unlisted';

export type UserRole = 'user' | 'creator' | 'admin';

export interface User {
  id: string;
  username: string;
  handle: string;
  displayName: string;
  avatar: string;
  banner: string;
  bio: string;
  subscribersCount: number;
  isVerified: boolean;
  joinedDate: string;
  socialLinks?: {
    website?: string;
    twitter?: string;
    github?: string;
    instagram?: string;
  };
  country: string;
  darkTheme: boolean;
  role: UserRole;
  isBanned?: boolean;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: number; // in seconds
  views: number;
  likesCount: number;
  dislikesCount: number;
  category: string;
  tags: string[];
  visibility: VideoVisibility;
  channelId: string;
  channelName: string;
  channelAvatar: string;
  channelVerified: boolean;
  uploadDate: string;
  isShort: boolean;
  isMonetized?: boolean;
  isAgeRestricted?: boolean;
  scheduledAt?: string;
  commentsCount: number;
  resolution?: string;
  audioTrack?: string;
  userLiked?: 'like' | 'dislike' | null;
}

export interface Comment {
  id: string;
  videoId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  likesCount: number;
  createdAt: string;
  repliesCount: number;
  isPinned?: boolean;
  isHeartedByCreator?: boolean;
  parentId?: string | null;
  userLiked?: boolean;
  replies?: Comment[];
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  userId: string;
  isPrivate: boolean;
  isCollaborative?: boolean;
  videosCount: number;
  videoIds: string[];
  updatedAt: string;
  thumbnailUrl: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'like' | 'comment' | 'subscription' | 'upload' | 'system';
  title: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: string;
  senderAvatar?: string;
}

export interface CommunityPost {
  id: string;
  channelId: string;
  channelName: string;
  channelAvatar: string;
  content: string;
  image?: string;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  pollOptions?: { id: string; text: string; votes: number }[];
  userVotedOptionId?: string;
  userLiked?: boolean;
}

export interface StudioAnalytics {
  totalViews: number;
  totalWatchTimeHours: number;
  subscriberCount: number;
  estimatedEarnings: number;
  viewsOverTime: { date: string; views: number }[];
}
