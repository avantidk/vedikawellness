import { Menu, Send } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AccountsView } from './components/AccountsView';
import { ComposeView } from './components/ComposeView';
import { OverviewView } from './components/OverviewView';
import { PostDetailView } from './components/PostDetailView';
import { PostsView } from './components/PostsView';
import { SetupView } from './components/SetupView';
import { Sidebar } from './components/Sidebar';
import { api } from './lib/api';
import type {
  ActiveTab,
  ConnectedAccount,
  OverviewData,
  PlatformSetupStatus,
  PostWithTargets,
} from './types';

interface ToastMessage {
  id: number;
  text: string;
}

const TAB_TITLES: Record<ActiveTab, string> = {
  overview: 'Overview',
  compose: 'Compose Upload',
  posts: 'Posts & Analytics',
  accounts: 'Connected Accounts',
  setup: 'API & OAuth Setup',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [setupStatus, setSetupStatus] = useState<PlatformSetupStatus | null>(null);
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [posts, setPosts] = useState<PostWithTargets[]>([]);
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const refreshAll = useCallback(async () => {
    try {
      const [cfg, ov, postsRes, accRes] = await Promise.all([
        api.getConfigStatus(),
        api.getOverview(),
        api.getPosts(),
        api.getAccounts(),
      ]);
      setSetupStatus(cfg);
      setOverview(ov);
      setPosts(postsRes.posts);
      setAccounts(accRes.accounts);
    } catch (err) {
      console.error('Failed to refresh workspace data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  // Listen for OAuth popup completion messages from YouTube, Meta, and TikTok callbacks
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const origin = event.origin || '';
      if (!origin.endsWith('.run.app') && !origin.includes('localhost')) {
        return;
      }
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        refreshAll();
        pushToast(event.data.message || 'Social account connected');
      } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        pushToast(event.data.message || 'Account connection failed');
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [refreshAll, pushToast]);

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setSelectedPostId(null);
  };

  const handleOpenPost = (postId: string) => {
    setSelectedPostId(postId);
    setActiveTab('posts');
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        accounts={accounts}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              className="md:hidden p-1.5 text-slate-600 hover:text-slate-900 rounded-md"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-400 whitespace-nowrap">BroadcastDesk</span>
              <span className="text-slate-300" aria-hidden="true">/</span>
              <h1 className="font-semibold text-slate-900 truncate">
                {selectedPostId ? 'Post Engagement' : TAB_TITLES[activeTab]}
              </h1>
            </div>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => handleSelectTab('compose')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Send className="h-3.5 w-3.5" />
              New Post
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1320px] w-full mx-auto">
          {selectedPostId ? (
            <PostDetailView
              postId={selectedPostId}
              onBack={() => setSelectedPostId(null)}
              onDeleted={() => {
                setSelectedPostId(null);
                refreshAll();
                pushToast('Post deleted');
              }}
              onUpdated={refreshAll}
            />
          ) : activeTab === 'overview' ? (
            <OverviewView
              data={overview}
              loading={loading}
              onNavigate={handleSelectTab}
              onOpenPost={handleOpenPost}
            />
          ) : activeTab === 'compose' ? (
            <ComposeView
              accounts={accounts}
              onPostCreated={(postId) => {
                refreshAll();
                handleOpenPost(postId);
                pushToast('Post created — inspect per-platform status and engagement');
              }}
              onNavigateAccounts={() => handleSelectTab('accounts')}
            />
          ) : activeTab === 'posts' ? (
            <PostsView
              posts={posts}
              loading={loading}
              onOpenPost={handleOpenPost}
              onComposeNew={() => handleSelectTab('compose')}
            />
          ) : activeTab === 'accounts' ? (
            <AccountsView
              accounts={accounts}
              setupStatus={setupStatus}
              onRefresh={refreshAll}
              onNavigateSetup={() => handleSelectTab('setup')}
            />
          ) : (
            <SetupView setupStatus={setupStatus} onRefreshStatus={refreshAll} />
          )}
        </main>
      </div>

      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="rounded-lg border border-slate-200 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg"
            >
              {toast.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
