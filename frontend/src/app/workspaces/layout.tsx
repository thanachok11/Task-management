'use client';
import { useAuthStore } from '@/store/authStore';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LogOut, LayoutDashboard, Settings, PanelLeftClose, PanelLeft } from 'lucide-react';
import Link from 'next/link';
import api from '@/lib/api';
import { useLanguageStore } from '@/store/languageStore';
import { translations } from '@/i18n/translations';

const NAV = [
  { href: '/workspaces',          labelKey: 'workspaces' as const, Icon: LayoutDashboard },
  { href: '/workspaces/settings', labelKey: 'settings'   as const, Icon: Settings },
];

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const { user, token, logout, setAuth } = useAuthStore();
  const { language, previewLanguage, initLanguage } = useLanguageStore();
  const router   = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [loading, setLoading]     = useState(true);

  const lang = previewLanguage || language;
  const t    = translations[lang as keyof typeof translations] || translations.en;

  useEffect(() => {
    initLanguage();
    const init = async () => {
      if (!token) { router.push('/login'); return; }
      if (!user) {
        try { const { data } = await api.get('/auth/me'); setAuth(data, token); }
        catch { logout(); router.push('/login'); return; }
      }
      setLoading(false);
    };
    init();
  }, [token, user, router, logout, setAuth, initLanguage]);

  if (loading || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#fafafa]">
        <div className="flex gap-1.5">
          {[0,1,2].map(i => (
            <div key={i} className="w-1.5 h-1.5 rounded-full bg-zinc-300 animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />
          ))}
        </div>
      </div>
    );
  }

  const initials = user.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="flex h-screen bg-[#fafafa] text-zinc-900 overflow-hidden">

      {/* Sidebar */}
      <aside className={`${collapsed ? 'w-[60px]' : 'w-[220px]'} shrink-0 flex flex-col border-r border-zinc-100 bg-white transition-all duration-200 ease-out`}>

        {/* Header */}
        <div className="flex items-center justify-between h-14 px-3 border-b border-zinc-100">
          {!collapsed && (
            <span className="text-sm font-semibold text-zinc-900 tracking-tight pl-1">ProTasker</span>
          )}
          <button
            onClick={() => setCollapsed(c => !c)}
            className={`p-1.5 rounded-md text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors ${collapsed ? 'mx-auto' : ''}`}
          >
            {collapsed ? <PanelLeft size={16} /> : <PanelLeftClose size={16} />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-2 space-y-0.5 mt-1">
          {NAV.map(({ href, labelKey, Icon }) => {
            const active = pathname === href || (href !== '/workspaces' && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-2.5 rounded-lg text-sm font-medium transition-colors h-9 ${collapsed ? 'justify-center px-0' : 'px-3'} ${
                  active
                    ? 'bg-zinc-100 text-zinc-900'
                    : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-800'
                }`}
              >
                <Icon size={16} className="shrink-0" />
                {!collapsed && <span>{t[labelKey]}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className={`p-2 border-t border-zinc-100 flex items-center gap-2 ${collapsed ? 'justify-center flex-col py-3' : ''}`}>
          <div className="w-7 h-7 rounded-full bg-zinc-900 text-white flex items-center justify-center text-[11px] font-semibold shrink-0">
            {initials}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-zinc-800 truncate">{user.name}</p>
              <p className="text-[11px] text-zinc-400 truncate">{user.email}</p>
            </div>
          )}
          <button
            onClick={() => { logout(); router.push('/login'); }}
            className="p-1.5 rounded-md text-zinc-300 hover:text-zinc-700 hover:bg-zinc-100 transition-colors shrink-0"
            title="Log out"
          >
            <LogOut size={14} />
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto bg-[#fafafa]">
        {children}
      </main>
    </div>
  );
}
