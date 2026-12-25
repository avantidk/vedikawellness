import { Check, Copy, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import type { PlatformSetupStatus } from '../types';

interface SetupViewProps {
  setupStatus: PlatformSetupStatus | null;
  onRefreshStatus: () => void;
}

export function SetupView({ setupStatus, onRefreshStatus }: SetupViewProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const fallbackOrigin =
    typeof window !== 'undefined' ? window.location.origin : '';

  const resolveCallback = (provider: 'youtube' | 'meta' | 'tiktok') => {
    if (setupStatus?.appUrl) return setupStatus.callbacks[provider];
    return `${fallbackOrigin}/api/auth/${provider}/callback`;
  };

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const providers = [
    {
      id: 'youtube' as const,
      title: '1. YouTube Data API v3 (Google Cloud Console)',
      configured: setupStatus?.youtubeConfigured ?? false,
      envVars: ['YOUTUBE_CLIENT_ID', 'YOUTUBE_CLIENT_SECRET'],
      portalUrl: 'https://console.cloud.google.com/apis/credentials',
      callbackUrl: resolveCallback('youtube'),
      scopes: 'youtube.upload, youtube.force-ssl, youtube.readonly',
      notes:
        'Enable "YouTube Data API v3", create an OAuth 2.0 Web Application Client ID, and add the Redirect URI below.',
    },
    {
      id: 'meta' as const,
      title: '2. Instagram & Facebook Pages (Meta for Developers)',
      configured: setupStatus?.metaConfigured ?? false,
      envVars: ['META_APP_ID', 'META_APP_SECRET'],
      portalUrl: 'https://developers.facebook.com/apps/',
      callbackUrl: resolveCallback('meta'),
      scopes:
        'pages_show_list, pages_read_engagement, pages_manage_posts, instagram_basic, instagram_content_publish, instagram_manage_comments',
      notes:
        'Create a Business Meta App, add Facebook Login for Business + Instagram Graph API, link your Instagram Business/Creator account to a Facebook Page, and whitelist the Redirect URI below.',
    },
    {
      id: 'tiktok' as const,
      title: '3. TikTok Content Posting & Display API',
      configured: setupStatus?.tiktokConfigured ?? false,
      envVars: ['TIKTOK_CLIENT_KEY', 'TIKTOK_CLIENT_SECRET'],
      portalUrl: 'https://developers.tiktok.com/apps/',
      callbackUrl: resolveCallback('tiktok'),
      scopes: 'user.info.basic, video.list, video.upload, video.publish',
      notes:
        'Add Login Kit, Display API, and Content Posting API products in TikTok for Developers, then add the Redirect URI below. Unaudited apps can immediately post to Creator Inbox drafts.',
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-6 py-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Official Developer App Setup &amp; OAuth Callbacks
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Add your Client IDs and Secrets in AI Studio Settings -&gt; Secrets. Secrets are read strictly on the backend.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefreshStatus}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap self-start sm:self-auto"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Check Secrets
        </button>
      </div>

      {providers.map((item) => (
        <section
          key={item.id}
          className="rounded-xl border border-slate-200 bg-white overflow-hidden"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-6 py-4 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
            <span
              className={`text-xs font-medium ${
                item.configured ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {item.configured ? 'Secrets configured' : 'Missing in Secrets'}
            </span>
          </div>

          <div className="p-6 space-y-4 text-xs">
            <p className="text-slate-600 leading-relaxed">{item.notes}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                <div className="text-slate-500 mb-1">Required Environment Secrets</div>
                <div className="font-mono font-semibold text-slate-900">
                  {item.envVars.join(' · ')}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                <div className="text-slate-500 mb-1">Developer Portal</div>
                <a
                  href={item.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-blue-700 hover:underline break-all"
                >
                  {item.portalUrl}
                </a>
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1.5">
                Authorized Redirect / Callback URI
              </label>
              <div className="flex items-center gap-2">
                <code className="flex-1 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-slate-800">
                  {item.callbackUrl}
                </code>
                <button
                  type="button"
                  onClick={() => copyText(item.id, item.callbackUrl)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 font-medium text-slate-700 hover:bg-slate-50 shrink-0"
                >
                  {copiedKey === item.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="text-slate-500">
              <span className="font-medium text-slate-700">Requested OAuth Scopes: </span>
              <span className="font-mono">{item.scopes}</span>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
