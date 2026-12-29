import React from 'react';
import {
  Home,
  BookOpen,
  Zap,
  Sliders,
  FileText,
  Settings,
  Sun,
  Moon,
  StickyNote,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import type { HubTab } from '../types';

interface SidebarProps {
  activeTab: HubTab;
  theme: 'light' | 'dark';
  onSelectTab: (tab: HubTab) => void;
  onToggleTheme: () => void;
  onOpenScratchpad: () => void;
}

const NAV_ITEMS: { id: HubTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'dictionary', label: 'Dicionário', icon: BookOpen },
  { id: 'snippets', label: 'Snippets', icon: Zap },
  { id: 'style', label: 'Estilo', icon: Sliders },
  { id: 'notes', label: 'Notas', icon: FileText },
  { id: 'settings', label: 'Ajustes', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  theme,
  onSelectTab,
  onToggleTheme,
  onOpenScratchpad,
}) => {
  return (
    <>
      <aside
        className="hidden md:flex w-60 shrink-0 flex-col justify-between border-r px-4 py-5"
        style={{ backgroundColor: 'var(--background-tertiary)', borderColor: 'var(--border)' }}
      >
        <div>
          <div className="mb-7 px-2">
            <BrandMark />
          </div>
          <nav className="flex flex-col gap-1" aria-label="Navegação principal">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectTab(id)}
                  className="flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--foreground)' : 'transparent',
                    color: active ? 'var(--background)' : 'var(--foreground)',
                  }}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-2 border-t pt-4" style={{ borderColor: 'var(--border)' }}>
          <button
            type="button"
            onClick={onOpenScratchpad}
            className="flex min-h-[44px] items-center gap-2.5 rounded-lg border px-3 text-sm font-medium transition-colors"
            style={{ borderColor: 'var(--border)', color: 'var(--foreground)', backgroundColor: 'var(--card)' }}
          >
            <StickyNote className="h-4 w-4" />
            <span>Scratchpad Flutuante</span>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 text-sm font-medium transition-colors"
            style={{ color: 'var(--foreground-muted)' }}
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            <span>{theme === 'light' ? 'Modo Escuro' : 'Modo Claro'}</span>
          </button>
        </div>
      </aside>

      <nav
        className="fixed bottom-0 left-0 right-0 z-40 flex md:hidden items-center justify-around border-t px-1 py-1"
        style={{
          backgroundColor: 'var(--card)',
          borderColor: 'var(--border)',
          paddingBottom: 'max(0.25rem, env(safe-area-inset-bottom))',
        }}
        aria-label="Navegação móvel"
      >
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className="flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 rounded-lg px-1.5 text-[11px] font-medium"
              style={{
                color: active ? 'var(--accent)' : 'var(--foreground-muted)',
              }}
            >
              <Icon className="h-4 w-4" />
              <span className="truncate max-w-[56px]">{label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
