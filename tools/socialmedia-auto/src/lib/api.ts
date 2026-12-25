import type {
  ConnectedAccount,
  OAuthProvider,
  OverviewData,
  PlatformId,
  PlatformSetupStatus,
  PostComment,
  PostWithTargets,
} from '../types';

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}

export const api = {
  getConfigStatus: () => requestJson<PlatformSetupStatus>('/api/config/status'),

  getOAuthUrl: (provider: OAuthProvider) =>
    requestJson<{ url: string }>(`/api/auth/${encodeURIComponent(provider)}/url`),

  getAccounts: () => requestJson<{ accounts: ConnectedAccount[] }>('/api/accounts'),

  disconnectAccount: (id: string) =>
    requestJson<{ ok: boolean }>(`/api/accounts/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getOverview: () => requestJson<OverviewData>('/api/overview'),

  getPosts: () => requestJson<{ posts: PostWithTargets[] }>('/api/posts'),

  getPostDetail: (id: string) =>
    requestJson<{ post: PostWithTargets; comments: PostComment[] }>(
      `/api/posts/${encodeURIComponent(id)}`,
    ),

  createPost: (formData: FormData) =>
    requestJson<{ post: PostWithTargets }>('/api/posts', {
      method: 'POST',
      body: formData,
    }),

  publishTarget: (postId: string, targetId: string) =>
    requestJson<{ post: PostWithTargets }>(
      `/api/posts/${encodeURIComponent(postId)}/targets/${encodeURIComponent(targetId)}/publish`,
      { method: 'POST' },
    ),

  syncEngagement: (postId: string) =>
    requestJson<{
      post: PostWithTargets;
      comments: PostComment[];
      errors: Array<{ platform: PlatformId; error: string }>;
    }>(`/api/posts/${encodeURIComponent(postId)}/sync`, { method: 'POST' }),

  replyToComment: (
    postId: string,
    payload: { targetId: string; externalCommentId: string; body: string },
  ) =>
    requestJson<{ comments: PostComment[] }>(
      `/api/posts/${encodeURIComponent(postId)}/comments/reply`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
    ),

  deletePost: (postId: string) =>
    requestJson<{ ok: boolean }>(`/api/posts/${encodeURIComponent(postId)}`, {
      method: 'DELETE',
    }),
};

export const PLATFORM_LABELS: Record<PlatformId, string> = {
  youtube: 'YouTube',
  instagram: 'Instagram',
  facebook: 'Facebook',
  tiktok: 'TikTok',
};

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return String(value);
}

export function formatRelativeTime(iso: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function formatTimestamp(iso: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
