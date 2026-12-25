export type PlatformId = 'youtube' | 'instagram' | 'facebook' | 'tiktok';
export type OAuthProvider = 'youtube' | 'meta' | 'tiktok';

export interface ConnectedAccount {
  id: string;
  platform: PlatformId;
  external_account_id: string;
  handle: string;
  display_name: string;
  avatar_url: string | null;
  token_expires_at: string | null;
  connected_at: string;
  updated_at: string;
}

export interface PostTarget {
  id: string;
  post_id: string;
  platform: PlatformId;
  account_id: string | null;
  account_name: string;
  custom_caption: string;
  external_post_id: string | null;
  permalink_url: string | null;
  status: 'pending' | 'published' | 'failed';
  error_message: string | null;
  views_count: number;
  likes_count: number;
  comments_count: number;
  shares_count: number;
  published_at: string | null;
  last_synced_at: string | null;
}

export interface PostWithTargets {
  id: string;
  title: string;
  caption: string;
  media_type: 'image' | 'video';
  media_filename: string;
  media_mime: string;
  media_size: number;
  youtube_privacy: 'public' | 'unlisted' | 'private';
  tiktok_mode: 'inbox' | 'direct';
  status: 'draft' | 'published' | 'partial' | 'failed';
  created_at: string;
  published_at: string | null;
  targets: PostTarget[];
  total_views: number;
  total_likes: number;
  total_comments: number;
  total_shares: number;
}

export interface PostComment {
  id: string;
  post_id: string;
  target_id: string;
  platform: PlatformId;
  external_comment_id: string;
  author_name: string;
  body: string;
  like_count: number;
  direction: 'inbound' | 'outbound';
  created_at: string;
  post_title?: string;
}

export interface OverviewData {
  counts: {
    published_posts: number;
    draft_posts: number;
    connected_accounts: number;
    total_views: number;
    total_likes: number;
    total_comments: number;
    total_shares: number;
  };
  accounts: ConnectedAccount[];
  recentPosts: PostWithTargets[];
  recentComments: PostComment[];
}

export interface PlatformSetupStatus {
  youtubeConfigured: boolean;
  metaConfigured: boolean;
  tiktokConfigured: boolean;
  appUrl: string;
  callbacks: {
    youtube: string;
    meta: string;
    tiktok: string;
  };
}

export type ActiveTab = 'overview' | 'compose' | 'posts' | 'accounts' | 'setup';
