import { AlertCircle, ExternalLink, Loader2, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { PLATFORM_LABELS, api, formatTimestamp } from '../lib/api';
import type {
  ConnectedAccount,
  OAuthProvider,
  PlatformSetupStatus,
} from '../types';

interface AccountsViewProps {
  accounts: ConnectedAccount[];
  setupStatus: PlatformSetupStatus | null;
  onRefresh: () => void;
  onNavigateSetup: () => void;
}

const CONNECTORS: Array<{
  provider: OAuthProvider;
  title: string;
  platformsLabel: string;
  description: string;
  configKey: keyof Pick<
    PlatformSetupStatus,
    'youtubeConfigured' | 'metaConfigured' | 'tiktokConfigured'
  >;
}> = [
  {
    provider: 'youtube',
    title: 'YouTube (Google OAuth 2.0)',
    platformsLabel: 'YouTube Channels & Shorts',
    description:
      'Upload videos directly to your YouTube channel, pull live view/like/comment counts, and reply to viewer comments.',
    configKey: 'youtubeConfigured',
  },
  {
    provider: 'meta',
    title: 'Instagram & Facebook (Meta OAuth 2.0)',
    platformsLabel: 'Instagram Business/Creator · Facebook Pages',
    description:
      'Authorizes both your Facebook Pages and any linked Instagram Business or Creator accounts in a single Meta login.',
    configKey: 'metaConfigured',
  },
  {
    provider: 'tiktok',
    title: 'TikTok (OAuth 2.0 + PKCE)',
    platformsLabel: 'TikTok Creator Account',
    description:
      'Send video/photo posts directly to your TikTok profile or Creator Inbox drafts and sync live video statistics.',
    configKey: 'tiktokConfigured',
  },
];

export function AccountsView({
  accounts,
  setupStatus,
  onRefresh,
  onNavigateSetup,
}: AccountsViewProps) {
  const [connecting, setConnecting] = useState<OAuthProvider | null>(null);
  const [disconnectingId, setDisconnectingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleConnect = async (provider: OAuthProvider) => {
    setError(null);
    setConnecting(provider);
    try {
      const { url } = await api.getOAuthUrl(provider);
      // Open the OAuth PROVIDER's URL directly in a popup (never a container route)
      const popup = window.open(url, 'oauth_popup', 'width=620,height=720');
      if (!popup) {
        setError('Your browser blocked the OAuth popup window. Allow popups for this site and try again.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start OAuth flow');
    } finally {
      setConnecting(null);
    }
  };

  const handleDisconnect = async (id: string) => {
    setError(null);
    setDisconnectingId(id);
    try {
      await api.disconnectAccount(id);
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to disconnect account');
    } finally {
      setDisconnectingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="flex-1">{error}</div>
          <button
            type="button"
            onClick={onNavigateSetup}
            className="font-semibold underline whitespace-nowrap"
          >
            API Setup
          </button>
        </div>
      )}

      {/* OAuth Connectors */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Connect Social Accounts</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Sign in with official OAuth 2.0 popups — tokens are stored securely on the server
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateSetup}
            className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap self-start sm:self-auto"
          >
            Configure OAuth Keys &amp; Callbacks
          </button>
        </div>

        <div className="divide-y divide-slate-200">
          {CONNECTORS.map((item) => {
            const configured = setupStatus ? setupStatus[item.configKey] : false;
            return (
              <div
                key={item.provider}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 py-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                    <span className="text-xs text-slate-400">· {item.platformsLabel}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 max-w-xl">{item.description}</p>
                  {!configured && (
                    <p className="mt-1 text-xs text-amber-700">
                      OAuth credentials not configured yet in Settings -&gt; Secrets.
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={connecting === item.provider}
                  onClick={() => handleConnect(item.provider)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    configured
                      ? 'bg-blue-700 text-white hover:bg-blue-800'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {connecting === item.provider ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <ExternalLink className="h-3.5 w-3.5" />
                  )}
                  Connect
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Connected Handles Table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">Linked Handles</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Active channels authorized for publishing and engagement syncing
          </p>
        </div>

        {accounts.length === 0 ? (
          <div className="px-6 py-10 text-center text-xs text-slate-500">
            No social accounts linked yet. Add your OAuth credentials under <strong>API Setup</strong> and click <strong>Connect</strong> above.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-6 pr-3">Platform</th>
                  <th className="py-3 px-3">Account</th>
                  <th className="py-3 px-3">Connected</th>
                  <th className="py-3 pl-3 pr-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {accounts.map((acc) => (
                  <tr key={acc.id}>
                    <td className="py-3.5 pl-6 pr-3 text-xs font-semibold text-slate-900 whitespace-nowrap">
                      {PLATFORM_LABELS[acc.platform]}
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="text-sm font-medium text-slate-900">{acc.display_name}</div>
                      <div className="text-xs font-mono text-slate-500">{acc.handle}</div>
                    </td>
                    <td className="py-3.5 px-3 text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap">
                      {formatTimestamp(acc.connected_at)}
                    </td>
                    <td className="py-3.5 pl-3 pr-6 text-right">
                      <button
                        type="button"
                        disabled={disconnectingId === acc.id}
                        onClick={() => handleDisconnect(acc.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Disconnect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
