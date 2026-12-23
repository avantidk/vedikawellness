import {
  FileVideo,
  LayoutDashboard,
  Link2,
  Send,
  Settings2,
  Share2,
  X,
} from 'lucide-react';
import type { ActiveTab, ConnectedAccount } from '../types';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  accounts: ConnectedAccount[];
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{ id: ActiveTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'compose', label: 'Compose', icon: Send },
  { id: 'posts', label: 'Posts & Analytics', icon: FileVideo },
  { id: 'accounts', label: 'Accounts', icon: Link2 },
  { id: 'setup', label: 'API Setup', icon: Settings2 },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  accounts,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const connectedPlatforms = new Set(accounts.map((a) => a.platform)).size;

  const content = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200 w-[248px]">
      <div className="flex items-center justify-between h-14 px-5 border-b border-slate-200">
        <button
          type="button"
          onClick={() => {
            onSelectTab('overview');
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 text-white shrink-0">
            <Share2 className="h-4 w-4" />
          </span>
          <span className="font-semibold text-[15px] tracking-tight text-slate-900 whitespace-nowrap">
            BroadcastDesk
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="md:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-blue-50 text-blue-800'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive ? 'text-blue-700' : 'text-slate-400'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200">
        <button
          type="button"
          onClick={() => {
            onSelectTab('accounts');
            onCloseMobile();
          }}
          className="w-full text-left rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 hover:bg-slate-100 transition-colors"
        >
          <div className="text-xs font-medium text-slate-900">Connected Channels</div>
          <div className="mt-0.5 text-xs text-slate-600 font-mono tabular-nums">
            {connectedPlatforms} / 4 platforms linked
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden md:block shrink-0 h-screen sticky top-0">
        {content}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
}
