import {
  ArrowRight,
  Eye,
  FileImage,
  Heart,
  Link2,
  MessageCircle,
  Send,
  Video,
} from 'lucide-react';
import {
  PLATFORM_LABELS,
  formatCompactNumber,
  formatRelativeTime,
} from '../lib/api';
import type { ActiveTab, OverviewData, PlatformId } from '../types';

interface OverviewViewProps {
  data: OverviewData | null;
  loading: boolean;
  onNavigate: (tab: ActiveTab) => void;
  onOpenPost: (postId: string) => void;
}

const ALL_PLATFORMS: PlatformId[] = ['youtube', 'instagram', 'facebook', 'tiktok'];

export function OverviewView({
  data,
  loading,
  onNavigate,
  onOpenPost,
}: OverviewViewProps) {
  const counts = data?.counts;
  const connectedMap = new Map((data?.accounts || []).map((a) => [a.platform, a]));

  return (
    <div className="space-y-6">
      {!loading && connectedMap.size === 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4">
          <div className="flex items-start gap-3">
            <Link2 className="h-5 w-5 text-blue-700 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Connect your YouTube, Instagram, Facebook, and TikTok accounts
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                Authorize your social handles via official OAuth to publish videos and photos in one click and pull live views, likes, and comments.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('accounts')}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
          >
            Connect Accounts
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* 4-Column Aggregated Cross-Platform KPIs */}
      <section aria-label="Cross-platform metrics">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 rounded-xl border border-slate-200 bg-white divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="p-5">
            <div className="text-xs font-medium text-slate-500">Published Posts</div>
            <div className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {loading ? '—' : (counts?.published_posts ?? 0)}
            </div>
            <div className="mt-1 text-xs text-slate-500 tabular-nums">
              {loading
                ? 'Loading...'
                : `${counts?.draft_posts ?? 0} drafts · ${counts?.connected_accounts ?? 0} linked handles`}
            </div>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium text-slate-500">Total Views</div>
            <div className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {loading ? '—' : formatCompactNumber(counts?.total_views ?? 0)}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              Combined across all platforms
            </div>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium text-slate-500">Total Likes</div>
            <div className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {loading ? '—' : formatCompactNumber(counts?.total_likes ?? 0)}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              Synced from official APIs
            </div>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium text-slate-500">Total Comments</div>
            <div className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {loading ? '—' : formatCompactNumber(counts?.total_comments ?? 0)}
            </div>
            <div className="mt-1 text-xs text-slate-500 tabular-nums">
              {loading ? 'Loading...' : `${formatCompactNumber(counts?.total_shares ?? 0)} shares tracked`}
            </div>
          </div>
        </div>
      </section>

      {/* Channel Status Strip */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">Social Channels</h2>
          <button
            type="button"
            onClick={() => onNavigate('accounts')}
            className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
          >
            Manage connections
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          {ALL_PLATFORMS.map((platform) => {
            const account = connectedMap.get(platform);
            return (
              <div key={platform} className="px-5 py-3.5">
                <div className="text-xs font-semibold text-slate-900">
                  {PLATFORM_LABELS[platform]}
                </div>
                <div className="mt-1 text-xs truncate">
                  {account ? (
                    <span className="text-emerald-700 font-medium">
                      Connected · {account.handle}
                    </span>
                  ) : (
                    <span className="text-slate-400">Not connected</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Two-Column Split: Recent Posts + Recent Comments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent Uploads</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Open any post to sync live views, likes, and reply to comments
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('posts')}
              className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
            >
              View all
            </button>
          </div>

          {loading ? (
            <div className="divide-y divide-slate-100">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-3.5 animate-pulse">
                  <div className="h-11 w-11 rounded-lg bg-slate-100 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 w-44 rounded bg-slate-100" />
                    <div className="h-3 w-32 rounded bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : !data || data.recentPosts.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                <FileImage className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-slate-900">No uploads yet</h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                Upload a video or photo once and publish it across YouTube, Instagram, Facebook, and TikTok simultaneously.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('compose')}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors"
              >
                <Send className="h-3.5 w-3.5" />
                Create First Post
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recentPosts.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => onOpenPost(post.id)}
                  className="w-full flex items-center gap-4 px-5 py-3.5 text-left hover:bg-slate-50 transition-colors"
                >
                  <div className="h-11 w-11 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                    {post.media_type === 'image' ? (
                      <img
                        src={`/api/media/${encodeURIComponent(post.media_filename)}`}
                        alt={post.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Video className="h-5 w-5 text-slate-500" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-slate-900 truncate">{post.title}</div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      <span>
                        {post.targets.length > 0
                          ? post.targets.map((t) => PLATFORM_LABELS[t.platform]).join(' · ')
                          : 'No targets selected'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {formatRelativeTime(post.published_at || post.created_at)}
                      </span>
                    </div>
                  </div>

                  <div className="hidden sm:flex items-center gap-4 text-xs text-slate-600 font-mono tabular-nums shrink-0">
                    <span className="inline-flex items-center gap-1" title="Views">
                      <Eye className="h-3.5 w-3.5 text-slate-400" />
                      {formatCompactNumber(post.total_views)}
                    </span>
                    <span className="inline-flex items-center gap-1" title="Likes">
                      <Heart className="h-3.5 w-3.5 text-slate-400" />
                      {formatCompactNumber(post.total_likes)}
                    </span>
                    <span className="inline-flex items-center gap-1" title="Comments">
                      <MessageCircle className="h-3.5 w-3.5 text-slate-400" />
                      {formatCompactNumber(post.total_comments)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Recent Synced Comments */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">Recent Comments</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Latest audience comments synced from YouTube, Instagram, and Facebook
            </p>
          </div>

          {loading ? (
            <div className="p-5 space-y-4 animate-pulse">
              {[0, 1, 2].map((i) => (
                <div key={i} className="space-y-1.5">
                  <div className="h-3.5 w-36 rounded bg-slate-100" />
                  <div className="h-3 w-full rounded bg-slate-100" />
                </div>
              ))}
            </div>
          ) : !data || data.recentComments.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                <MessageCircle className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-slate-900">No synced comments yet</h3>
              <p className="mt-1 text-xs text-slate-500 max-w-xs mx-auto">
                Publish a post and click Refresh Engagement inside its detail view to fetch live likes, views, and comments.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-[440px] overflow-y-auto">
              {data.recentComments.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onOpenPost(c.post_id)}
                  className="w-full px-5 py-3.5 text-left hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-900 truncate">
                      {c.author_name}
                      <span className="font-normal text-slate-400">
                        {' '}· {PLATFORM_LABELS[c.platform]}
                      </span>
                    </span>
                    <span className="font-mono text-slate-400 tabular-nums shrink-0">
                      {formatRelativeTime(c.created_at)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-700 line-clamp-2">{c.body}</p>
                  {c.post_title && (
                    <div className="mt-1 text-xs text-slate-400 truncate">On {c.post_title}</div>
                  )}
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
