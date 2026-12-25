import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  Heart,
  Loader2,
  MessageCircle,
  RefreshCw,
  Reply as ReplyIcon,
  Send,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  PLATFORM_LABELS,
  api,
  formatBytes,
  formatCompactNumber,
  formatTimestamp,
} from '../lib/api';
import type { PlatformId, PostComment, PostWithTargets } from '../types';

interface PostDetailViewProps {
  postId: string;
  onBack: () => void;
  onDeleted: () => void;
  onUpdated: () => void;
}

export function PostDetailView({
  postId,
  onBack,
  onDeleted,
  onUpdated,
}: PostDetailViewProps) {
  const [post, setPost] = useState<PostWithTargets | null>(null);
  const [comments, setComments] = useState<PostComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [publishingTargetId, setPublishingTargetId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [syncNotes, setSyncNotes] = useState<string[]>([]);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [commentFilter, setCommentFilter] = useState<'all' | PlatformId>('all');
  const [replyingTo, setReplyingTo] = useState<PostComment | null>(null);
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);

  const loadDetail = async () => {
    try {
      const res = await api.getPostDetail(postId);
      setPost(res.post);
      setComments(res.comments);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load post details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    loadDetail();
  }, [postId]);

  const filteredComments = useMemo(() => {
    if (commentFilter === 'all') return comments;
    return comments.filter((c) => c.platform === commentFilter);
  }, [comments, commentFilter]);

  const handleSync = async () => {
    setSyncing(true);
    setError(null);
    setSyncNotes([]);
    try {
      const res = await api.syncEngagement(postId);
      setPost(res.post);
      setComments(res.comments);
      if (res.errors.length > 0) {
        setSyncNotes(res.errors.map((e) => `${PLATFORM_LABELS[e.platform]}: ${e.error}`));
      }
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sync engagement metrics');
    } finally {
      setSyncing(false);
    }
  };

  const handlePublishTarget = async (targetId: string) => {
    setPublishingTargetId(targetId);
    setError(null);
    try {
      const res = await api.publishTarget(postId, targetId);
      setPost(res.post);
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to publish to platform');
      await loadDetail();
    } finally {
      setPublishingTargetId(null);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyingTo || !replyText.trim()) return;
    setReplyError(null);
    setSendingReply(true);
    try {
      const res = await api.replyToComment(postId, {
        targetId: replyingTo.target_id,
        externalCommentId: replyingTo.external_comment_id,
        body: replyText.trim(),
      });
      setComments(res.comments);
      setReplyText('');
      setReplyingTo(null);
      onUpdated();
    } catch (err) {
      setReplyError(err instanceof Error ? err.message : 'Failed to post reply');
    } finally {
      setSendingReply(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.deletePost(postId);
      onDeleted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete post');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 animate-pulse space-y-4">
        <div className="h-5 w-64 rounded bg-slate-100" />
        <div className="h-44 w-full rounded bg-slate-100" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm text-slate-600">{error || 'Post not found.'}</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Posts
        </button>
      </div>
    );
  }

  const hasPublishedTarget = post.targets.some((t) => t.status === 'published');

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to posts"
            className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-slate-900 truncate">{post.title}</h2>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
              <span className="capitalize">{post.media_type}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{formatBytes(post.media_size)}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {formatTimestamp(post.published_at || post.created_at)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {hasPublishedTarget && (
            <button
              type="button"
              disabled={syncing}
              onClick={handleSync}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              {syncing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              {syncing ? 'Syncing...' : 'Refresh Engagement'}
            </button>
          )}

          {confirmDelete ? (
            <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs">
              <span className="text-red-700 font-medium">Delete post?</span>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="font-semibold text-red-700 underline"
              >
                {deleting ? 'Deleting...' : 'Confirm'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="text-slate-600 hover:text-slate-900"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 hover:border-red-200 hover:text-red-600 transition-colors whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {syncNotes.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 space-y-1">
          {syncNotes.map((note, idx) => (
            <div key={idx}>{note}</div>
          ))}
        </div>
      )}

      {/* 4-Column Total Post Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 rounded-xl border border-slate-200 bg-white divide-y lg:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Total Views</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {formatCompactNumber(post.total_views)}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Total Likes</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {formatCompactNumber(post.total_likes)}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Total Comments</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {formatCompactNumber(post.total_comments)}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Total Shares</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {formatCompactNumber(post.total_shares)}
          </div>
        </div>
      </div>

      {/* Per-Platform Breakdown Table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-semibold text-slate-900">Per-Platform Performance &amp; Delivery</h3>
        </div>
        {post.targets.length === 0 ? (
          <div className="px-5 py-8 text-center text-xs text-slate-500">
            No target platforms configured for this draft.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-500">
                  <th className="py-3 pl-5 pr-3 font-medium">Platform</th>
                  <th className="py-3 px-3 font-medium">Status</th>
                  <th className="py-3 px-3 text-right font-medium">Views</th>
                  <th className="py-3 px-3 text-right font-medium">Likes</th>
                  <th className="py-3 px-3 text-right font-medium">Comments</th>
                  <th className="py-3 px-3 text-right font-medium">Shares</th>
                  <th className="py-3 pl-3 pr-5 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {post.targets.map((target) => (
                  <tr key={target.id}>
                    <td className="py-3.5 pl-5 pr-3">
                      <div className="font-semibold text-slate-900">
                        {PLATFORM_LABELS[target.platform]}
                      </div>
                      <div className="text-slate-500 mt-0.5">{target.account_name}</div>
                      {target.error_message && (
                        <div className="mt-1 text-red-600 max-w-md break-words">
                          {target.error_message}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      {target.status === 'published' && (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Published
                        </span>
                      )}
                      {target.status === 'pending' && (
                        <span className="inline-flex items-center gap-1 text-slate-600">
                          <Clock className="h-3.5 w-3.5" /> Draft
                        </span>
                      )}
                      {target.status === 'failed' && (
                        <span className="inline-flex items-center gap-1 font-medium text-red-600">
                          <XCircle className="h-3.5 w-3.5" /> Failed
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-slate-800 tabular-nums">
                      {formatCompactNumber(target.views_count)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-slate-800 tabular-nums">
                      {formatCompactNumber(target.likes_count)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-slate-800 tabular-nums">
                      {formatCompactNumber(target.comments_count)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-slate-800 tabular-nums">
                      {formatCompactNumber(target.shares_count)}
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                      {target.status === 'published' && target.permalink_url ? (
                        <a
                          href={target.permalink_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-blue-700 hover:text-blue-800"
                        >
                          View live
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : target.status !== 'published' ? (
                        <button
                          type="button"
                          disabled={publishingTargetId === target.id}
                          onClick={() => handlePublishTarget(target.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                          {publishingTargetId === target.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Send className="h-3 w-3" />
                          )}
                          {target.status === 'failed' ? 'Retry' : 'Publish'}
                        </button>
                      ) : (
                        <span className="text-slate-400">Published</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Media Preview + Unified Comments Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="bg-slate-950 flex items-center justify-center max-h-[380px]">
            {post.media_type === 'image' ? (
              <img
                src={`/api/media/${encodeURIComponent(post.media_filename)}`}
                alt={post.title}
                referrerPolicy="no-referrer"
                className="max-h-[380px] w-full object-contain"
              />
            ) : (
              <video
                src={`/api/media/${encodeURIComponent(post.media_filename)}`}
                controls
                className="max-h-[380px] w-full object-contain"
              />
            )}
          </div>
          {post.caption && (
            <div className="px-5 py-4 border-t border-slate-200">
              <div className="text-xs font-medium text-slate-500 mb-1">Master Caption</div>
              <p className="text-sm text-slate-800 whitespace-pre-wrap">{post.caption}</p>
            </div>
          )}
        </section>

        <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-slate-200">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Audience Comments</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                View and reply to comments from YouTube, Instagram, and Facebook
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 self-start">
              {(['all', 'youtube', 'instagram', 'facebook'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setCommentFilter(tab)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    commentFilter === tab
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab === 'all' ? 'All' : PLATFORM_LABELS[tab]}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 space-y-3 max-h-[460px] min-h-[240px] overflow-y-auto bg-slate-50/40">
            {filteredComments.length === 0 ? (
              <div className="py-12 text-center">
                <MessageCircle className="mx-auto h-6 w-6 text-slate-300" />
                <p className="mt-2.5 text-sm font-medium text-slate-700">No synced comments yet</p>
                <p className="mt-1 text-xs text-slate-500 max-w-xs mx-auto">
                  Click <strong>Refresh Engagement</strong> above to pull the latest comments and likes directly from your connected accounts.
                </p>
              </div>
            ) : (
              filteredComments.map((c) => {
                const isOutbound = c.direction === 'outbound';
                return (
                  <div
                    key={c.id}
                    className={`rounded-xl border px-4 py-3 ${
                      isOutbound
                        ? 'ml-8 border-blue-200 bg-blue-50/50'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-semibold text-slate-900 truncate">
                          {c.author_name}
                        </span>
                        <span className="text-slate-400">· {PLATFORM_LABELS[c.platform]}</span>
                        {isOutbound && <span className="text-blue-700 font-medium">· Your reply</span>}
                      </div>
                      <span className="font-mono text-slate-400 tabular-nums shrink-0">
                        {formatTimestamp(c.created_at)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-800 whitespace-pre-wrap break-words">
                      {c.body}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                        <Heart className="h-3 w-3" /> {c.like_count}
                      </span>
                      {!isOutbound && c.platform !== 'tiktok' && (
                        <button
                          type="button"
                          onClick={() => {
                            setReplyingTo(c);
                            setReplyError(null);
                          }}
                          className="inline-flex items-center gap-1 font-medium text-blue-700 hover:text-blue-800"
                        >
                          <ReplyIcon className="h-3 w-3" />
                          Reply
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {replyingTo && (
            <form onSubmit={handleSendReply} className="p-4 border-t border-slate-200 bg-white space-y-2.5">
              {replyError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {replyError}
                </div>
              )}
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span className="truncate">
                  Replying to <strong>{replyingTo.author_name}</strong> on{' '}
                  {PLATFORM_LABELS[replyingTo.platform]}
                </span>
                <button
                  type="button"
                  onClick={() => setReplyingTo(null)}
                  className="text-slate-400 hover:text-slate-700"
                >
                  Cancel
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Write your reply on ${PLATFORM_LABELS[replyingTo.platform]}...`}
                  className="flex-1 rounded-lg border border-slate-200 px-3.5 py-2 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sendingReply || !replyText.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap"
                >
                  {sendingReply ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  Send Reply
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
