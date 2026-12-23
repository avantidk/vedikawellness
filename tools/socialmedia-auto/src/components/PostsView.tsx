import {
  Eye,
  FileImage,
  Heart,
  MessageCircle,
  Search,
  Send,
  Video,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  PLATFORM_LABELS,
  formatCompactNumber,
  formatRelativeTime,
} from '../lib/api';
import type { PostWithTargets } from '../types';

interface PostsViewProps {
  posts: PostWithTargets[];
  loading: boolean;
  onOpenPost: (postId: string) => void;
  onComposeNew: () => void;
}

type PostFilter = 'all' | 'published' | 'draft' | 'video' | 'image';

export function PostsView({ posts, loading, onOpenPost, onComposeNew }: PostsViewProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<PostFilter>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (filter === 'published' && post.status === 'draft') return false;
      if (filter === 'draft' && post.status !== 'draft') return false;
      if (filter === 'video' && post.media_type !== 'video') return false;
      if (filter === 'image' && post.media_type !== 'image') return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.caption.toLowerCase().includes(q) ||
        post.targets.some((t) => t.platform.includes(q))
      );
    });
  }, [posts, query, filter]);

  const filters: Array<{ id: PostFilter; label: string }> = [
    { id: 'all', label: 'All' },
    { id: 'published', label: 'Published' },
    { id: 'draft', label: 'Drafts' },
    { id: 'video', label: 'Videos' },
    { id: 'image', label: 'Photos' },
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-slate-200">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 self-start">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filter === item.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search posts, captions, platforms..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-700 focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="divide-y divide-slate-100">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-4 px-5 py-4 animate-pulse">
              <div className="h-11 w-11 rounded-lg bg-slate-100 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-48 rounded bg-slate-100" />
                <div className="h-3 w-36 rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
            <FileImage className="h-5 w-5" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">
            {posts.length === 0 ? 'No posts yet' : 'No matching posts'}
          </h3>
          <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
            {posts.length === 0
              ? 'Upload your first photo or video to distribute across YouTube, Instagram, Facebook, and TikTok.'
              : 'Try adjusting your search or filter selection.'}
          </p>
          {posts.length === 0 && (
            <button
              type="button"
              onClick={onComposeNew}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors"
            >
              <Send className="h-3.5 w-3.5" />
              Create First Post
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 pl-5 pr-3">Post</th>
                <th className="py-3 px-3">Channels</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Views</th>
                <th className="py-3 px-3 text-right">Likes</th>
                <th className="py-3 px-3 text-right">Comments</th>
                <th className="py-3 pl-3 pr-5 text-right">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((post) => (
                <tr
                  key={post.id}
                  onClick={() => onOpenPost(post.id)}
                  className="cursor-pointer hover:bg-slate-50 transition-colors"
                >
                  <td className="py-3.5 pl-5 pr-3 max-w-sm">
                    <div className="flex items-center gap-3.5">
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
                      <div className="min-w-0">
                        <div className="font-medium text-slate-900 truncate">{post.title}</div>
                        <div className="text-xs text-slate-500 truncate mt-0.5">
                          {post.caption || `${post.media_type === 'image' ? 'Photo' : 'Video'}`}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-3 text-xs text-slate-600 whitespace-nowrap">
                    {post.targets.length > 0
                      ? post.targets.map((t) => PLATFORM_LABELS[t.platform]).join(' · ')
                      : '—'}
                  </td>

                  <td className="py-3.5 px-3 whitespace-nowrap text-xs">
                    <span
                      className={
                        post.status === 'published'
                          ? 'font-medium text-emerald-700'
                          : post.status === 'partial'
                            ? 'font-medium text-amber-700'
                            : post.status === 'failed'
                              ? 'font-medium text-red-600'
                              : 'text-slate-500'
                      }
                    >
                      {post.status === 'published'
                        ? 'Published'
                        : post.status === 'partial'
                          ? 'Partial'
                          : post.status === 'failed'
                            ? 'Failed'
                            : 'Draft'}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                    <span className="inline-flex items-center justify-end gap-1">
                      <Eye className="h-3.5 w-3.5 text-slate-400" />
                      {formatCompactNumber(post.total_views)}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                    <span className="inline-flex items-center justify-end gap-1">
                      <Heart className="h-3.5 w-3.5 text-slate-400" />
                      {formatCompactNumber(post.total_likes)}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                    <span className="inline-flex items-center justify-end gap-1">
                      <MessageCircle className="h-3.5 w-3.5 text-slate-400" />
                      {formatCompactNumber(post.total_comments)}
                    </span>
                  </td>

                  <td className="py-3.5 pl-3 pr-5 text-right font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                    {formatRelativeTime(post.published_at || post.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
