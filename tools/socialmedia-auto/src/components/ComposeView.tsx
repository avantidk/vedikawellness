import {
  AlertCircle,
  Check,
  FileImage,
  Heart,
  Loader2,
  MessageCircle,
  Send,
  Share2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PLATFORM_LABELS, api, formatBytes } from '../lib/api';
import type { ConnectedAccount, PlatformId } from '../types';

interface ComposeViewProps {
  accounts: ConnectedAccount[];
  onPostCreated: (postId: string) => void;
  onNavigateAccounts: () => void;
}

const ALL_PLATFORMS: PlatformId[] = ['youtube', 'instagram', 'facebook', 'tiktok'];
const ACCEPTED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/quicktime',
  'video/webm',
];
const MAX_UPLOAD_BYTES = 128 * 1024 * 1024;

export function ComposeView({
  accounts,
  onPostCreated,
  onNavigateAccounts,
}: ComposeViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<PlatformId[]>([
    'youtube',
    'instagram',
    'facebook',
    'tiktok',
  ]);
  const [customizeCaptions, setCustomizeCaptions] = useState(false);
  const [customCaptions, setCustomCaptions] = useState<Partial<Record<PlatformId, string>>>({});

  const [youtubePrivacy, setYoutubePrivacy] = useState<'public' | 'unlisted' | 'private'>('public');
  const [tiktokMode, setTiktokMode] = useState<'inbox' | 'direct'>('inbox');
  const [previewPlatform, setPreviewPlatform] = useState<PlatformId>('instagram');

  const [submitting, setSubmitting] = useState<'publish' | 'draft' | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const connectedByPlatform = useMemo(() => {
    const map = new Map<PlatformId, ConnectedAccount>();
    for (const acc of accounts) {
      if (!map.has(acc.platform)) map.set(acc.platform, acc);
    }
    return map;
  }, [accounts]);

  const isVideo = file ? file.type.startsWith('video/') : false;
  const isPng = file ? file.type === 'image/png' : false;

  const getCompatibilityNote = (platform: PlatformId): string | null => {
    if (!file) return null;
    if (platform === 'youtube' && !isVideo) {
      return 'YouTube requires a video file (MP4/MOV)';
    }
    if (platform === 'tiktok' && isPng) {
      return 'TikTok photos require JPEG or WebP (PNG unsupported)';
    }
    return null;
  };

  const handleFileSelected = (candidate: File | null) => {
    setError(null);
    if (!candidate) return;
    if (!ACCEPTED_TYPES.includes(candidate.type)) {
      setError('Unsupported format. Allowed: JPEG, PNG, WebP photos and MP4, MOV, WebM videos.');
      return;
    }
    if (candidate.size > MAX_UPLOAD_BYTES) {
      setError('File exceeds the 128 MB upload limit.');
      return;
    }
    setFile(candidate);
    if (!title.trim()) {
      setTitle(candidate.name.replace(/\.[^.]+$/, ''));
    }
    // Auto-deselect YouTube when uploading a static photo
    if (!candidate.type.startsWith('video/')) {
      setSelectedPlatforms((prev) => prev.filter((p) => p !== 'youtube'));
      if (previewPlatform === 'youtube') setPreviewPlatform('instagram');
    }
  };

  const togglePlatform = (platform: PlatformId) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platform) ? prev.filter((p) => p !== platform) : [...prev, platform],
    );
  };

  const handleSubmit = async (action: 'publish' | 'draft') => {
    setError(null);
    if (!file) {
      setError('Upload a photo or video first.');
      return;
    }
    if (action === 'publish') {
      if (selectedPlatforms.length === 0) {
        setError('Select at least one target platform.');
        return;
      }
      const connectedSelected = selectedPlatforms.filter((p) => connectedByPlatform.has(p));
      if (connectedSelected.length === 0) {
        setError(
          'None of the selected platforms are connected yet. Connect your accounts first or click "Save Draft".',
        );
        return;
      }
    }

    setSubmitting(action);
    try {
      const formData = new FormData();
      formData.append('media', file);
      formData.append('title', title.trim() || file.name.replace(/\.[^.]+$/, ''));
      formData.append('caption', caption);
      formData.append('platforms', JSON.stringify(selectedPlatforms));
      formData.append('customCaptions', JSON.stringify(customizeCaptions ? customCaptions : {}));
      formData.append('youtubePrivacy', youtubePrivacy);
      formData.append('tiktokMode', tiktokMode);
      formData.append('action', action);

      const res = await api.createPost(formData);
      onPostCreated(res.post.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to publish post');
    } finally {
      setSubmitting(null);
    }
  };

  const activePreviewCaption =
    (customizeCaptions && customCaptions[previewPlatform]?.trim()) || caption;
  const activePreviewHandle =
    connectedByPlatform.get(previewPlatform)?.handle || `@your_${previewPlatform}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left: Multi-Platform Media Composer */}
      <div className="lg:col-span-7 flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            Upload Once, Publish Everywhere
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Upload your photo or video and dispatch directly to YouTube, Instagram, Facebook, and TikTok.
          </p>
        </div>

        <div className="p-6 space-y-6 flex-1">
          {error && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <div className="flex-1">{error}</div>
              {accounts.length === 0 && (
                <button
                  type="button"
                  onClick={onNavigateAccounts}
                  className="font-semibold underline whitespace-nowrap"
                >
                  Connect Accounts
                </button>
              )}
            </div>
          )}

          {/* Media Upload Dropzone */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">
              Video or Photo Asset
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm"
              className="hidden"
              onChange={(e) => handleFileSelected(e.target.files?.[0] || null)}
            />
            {!file ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  handleFileSelected(e.dataTransfer.files?.[0] || null);
                }}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`cursor-pointer rounded-xl border border-dashed px-6 py-10 text-center transition-colors ${
                  dragActive
                    ? 'border-blue-600 bg-blue-50/50'
                    : 'border-slate-300 bg-slate-50/70 hover:border-slate-400 hover:bg-slate-50'
                }`}
              >
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-600">
                  <Upload className="h-5 w-5" />
                </div>
                <p className="mt-3 text-sm font-medium text-slate-900">
                  Drop a video or photo here, or click to select
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Videos: MP4, MOV, WebM up to 128 MB · Photos: JPEG, PNG, WebP
                </p>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white border border-slate-200 text-blue-700 shrink-0">
                    <FileImage className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 truncate">{file.name}</div>
                    <div className="text-xs text-slate-500 font-mono tabular-nums">
                      {file.type} · {formatBytes(file.size)}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  aria-label="Remove file"
                  className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Target Platform Selection */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-700">Target Social Handles</span>
              <button
                type="button"
                onClick={onNavigateAccounts}
                className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
              >
                Manage accounts
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ALL_PLATFORMS.map((platform) => {
                const account = connectedByPlatform.get(platform);
                const selected = selectedPlatforms.includes(platform);
                const compatNote = getCompatibilityNote(platform);
                return (
                  <button
                    key={platform}
                    type="button"
                    onClick={() => togglePlatform(platform)}
                    className={`flex items-start justify-between gap-3 rounded-lg border px-3.5 py-3 text-left transition-colors ${
                      selected
                        ? 'border-blue-700 bg-blue-50/50'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900">
                        {PLATFORM_LABELS[platform]}
                      </div>
                      <div className="mt-0.5 text-xs truncate">
                        {account ? (
                          <span className="text-emerald-700">{account.handle}</span>
                        ) : (
                          <span className="text-slate-400">Not connected</span>
                        )}
                      </div>
                      {compatNote && (
                        <div className="mt-1 text-[11px] text-amber-700">{compatNote}</div>
                      )}
                    </div>
                    <span
                      className={`mt-0.5 flex h-4 w-4 items-center justify-center rounded border shrink-0 ${
                        selected
                          ? 'border-blue-700 bg-blue-700 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {selected && <Check className="h-3 w-3" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title & Master Caption */}
          <div className="space-y-4">
            <div>
              <label htmlFor="post-title" className="block text-xs font-medium text-slate-700 mb-1.5">
                Title (used for YouTube video title &amp; dashboard reference)
              </label>
              <input
                id="post-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={100}
                placeholder="e.g. Behind the scenes — Studio Tour"
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="post-caption" className="text-xs font-medium text-slate-700">
                  Master Caption &amp; Hashtags
                </label>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  {caption.length} / 2200
                </span>
              </div>
              <textarea
                id="post-caption"
                rows={4}
                value={caption}
                onChange={(e) => setCaption(e.target.value.slice(0, 2200))}
                placeholder="Write your caption, description, and hashtags..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15 resize-y"
              />
              <label className="mt-2 inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={customizeCaptions}
                  onChange={(e) => setCustomizeCaptions(e.target.checked)}
                  className="rounded border-slate-300 text-blue-700 focus:ring-blue-700"
                />
                Customize caption per platform
              </label>
            </div>

            {customizeCaptions && selectedPlatforms.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                {selectedPlatforms.map((platform) => (
                  <div key={platform}>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      {PLATFORM_LABELS[platform]} Caption Override
                    </label>
                    <textarea
                      rows={2}
                      value={customCaptions[platform] ?? ''}
                      onChange={(e) =>
                        setCustomCaptions((prev) => ({ ...prev, [platform]: e.target.value }))
                      }
                      placeholder={`Leave blank to use master caption for ${PLATFORM_LABELS[platform]}`}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Platform-Specific Publishing Options */}
          {(selectedPlatforms.includes('youtube') || selectedPlatforms.includes('tiktok')) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200">
              {selectedPlatforms.includes('youtube') && (
                <div>
                  <label htmlFor="yt-privacy" className="block text-xs font-medium text-slate-700 mb-1.5">
                    YouTube Visibility
                  </label>
                  <select
                    id="yt-privacy"
                    value={youtubePrivacy}
                    onChange={(e) =>
                      setYoutubePrivacy(e.target.value as 'public' | 'unlisted' | 'private')
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
                  >
                    <option value="public">Public</option>
                    <option value="unlisted">Unlisted</option>
                    <option value="private">Private</option>
                  </select>
                </div>
              )}

              {selectedPlatforms.includes('tiktok') && (
                <div>
                  <label htmlFor="tt-mode" className="block text-xs font-medium text-slate-700 mb-1.5">
                    TikTok Delivery Mode
                  </label>
                  <select
                    id="tt-mode"
                    value={tiktokMode}
                    onChange={(e) => setTiktokMode(e.target.value as 'inbox' | 'direct')}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
                  >
                    <option value="inbox">Inbox Draft (works before TikTok app audit)</option>
                    <option value="direct">Direct Post (requires approved video.publish)</option>
                  </select>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Action Bar */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-slate-200 bg-slate-50/70">
          <button
            type="button"
            disabled={submitting !== null || !file}
            onClick={() => handleSubmit('draft')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            {submitting === 'draft' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Save Draft
          </button>

          <button
            type="button"
            disabled={submitting !== null || !file || selectedPlatforms.length === 0}
            onClick={() => handleSubmit('publish')}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            {submitting === 'publish' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            {submitting === 'publish'
              ? 'Publishing...'
              : `Publish to ${selectedPlatforms.length} Platform${selectedPlatforms.length === 1 ? '' : 's'}`}
          </button>
        </div>
      </div>

      {/* Right: Multi-Platform Live Preview */}
      <div className="lg:col-span-5 flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Feed Preview</h2>
            <p className="text-xs text-slate-500 mt-0.5">Inspect how your upload renders per network</p>
          </div>
        </div>

        <div className="px-5 pt-4">
          <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-slate-100">
            {ALL_PLATFORMS.map((platform) => (
              <button
                key={platform}
                type="button"
                onClick={() => setPreviewPlatform(platform)}
                className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  previewPlatform === platform
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {PLATFORM_LABELS[platform]}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5 flex-1 flex flex-col justify-between gap-5">
          {/* Simulated Platform Card */}
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-slate-100 text-xs">
              <div className="font-semibold text-slate-900 truncate">{activePreviewHandle}</div>
              <span className="text-slate-400">{PLATFORM_LABELS[previewPlatform]}</span>
            </div>

            <div className="bg-slate-950 flex items-center justify-center min-h-[240px] max-h-[320px]">
              {previewUrl && file ? (
                isVideo ? (
                  <video
                    src={previewUrl}
                    controls
                    className="w-full max-h-[320px] object-contain"
                  />
                ) : (
                  <img
                    src={previewUrl}
                    alt="Post preview"
                    className="w-full max-h-[320px] object-cover"
                  />
                )
              ) : (
                <div className="flex flex-col items-center justify-center px-6 py-12 text-center text-slate-400">
                  <FileImage className="h-7 w-7 text-slate-500" />
                  <span className="mt-2 text-xs">Upload a photo or video to preview</span>
                </div>
              )}
            </div>

            <div className="p-3.5 space-y-2">
              {previewPlatform === 'youtube' && (
                <div className="text-sm font-semibold text-slate-900">
                  {title.trim() || 'Untitled YouTube Video'}
                </div>
              )}
              <div className="flex items-center gap-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Heart className="h-3.5 w-3.5" /> Like
                </span>
                <span className="inline-flex items-center gap-1">
                  <MessageCircle className="h-3.5 w-3.5" /> Comment
                </span>
                <span className="inline-flex items-center gap-1">
                  <Share2 className="h-3.5 w-3.5" /> Share
                </span>
              </div>
              <p className="text-xs text-slate-700 whitespace-pre-wrap break-words line-clamp-4">
                {activePreviewCaption.trim() || 'Your caption will appear here.'}
              </p>
            </div>
          </div>

          {/* Format Readiness Summary */}
          <div className="border-t border-slate-200 pt-4">
            <h3 className="text-xs font-semibold text-slate-900 mb-2">
              Platform Format Rules
            </h3>
            <dl className="divide-y divide-slate-100 text-xs">
              <div className="flex items-center justify-between py-2">
                <dt className="text-slate-500">YouTube</dt>
                <dd className="text-slate-700">Videos &amp; Shorts (MP4/MOV)</dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-slate-500">Instagram</dt>
                <dd className="text-slate-700">Photos (JPEG/PNG) &amp; Reels (MP4)</dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-slate-500">Facebook Pages</dt>
                <dd className="text-slate-700">Photos &amp; Videos (Direct upload)</dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-slate-500">TikTok</dt>
                <dd className="text-slate-700">Videos (MP4) &amp; Photos (JPEG/WebP)</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
