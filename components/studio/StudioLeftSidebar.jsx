'use client';

import React from 'react';
import {
  Sparkles,
  LayoutGrid,
  FolderKanban,
  Heart,
  History,
  Settings,
  HelpCircle,
  ChevronRight,
  User,
} from 'lucide-react';
import { SignedIn, SignedOut, SignInButton, UserButton } from '@clerk/nextjs';

const NAV_ITEMS = [
  { id: 'create', label: 'Create', icon: Sparkles },
  { id: 'studio', label: 'Studio', icon: LayoutGrid },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'favorites', label: 'Favorites', icon: Heart },
  { id: 'history', label: 'History', icon: History },
];

export function StudioLeftSidebar({
  activeNav = 'create',
  onSelectNav,
  onOpenSettings,
  historyCount = 0,
  favoritesCount = 0,
}) {
  const hasClerk = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  return (
    <aside className="w-60 bg-white border-r border-[#e5e7eb] flex flex-col justify-between p-4 shrink-0 min-h-screen select-none">
      {/* Top: Brand Logo */}
      <div className="space-y-6">
        <div className="flex items-center gap-2.5 px-2">
          <div className="w-8 h-8 rounded-xl bg-[#5850ec] text-white flex items-center justify-center shadow-sm">
            <span className="font-bold text-base tracking-tighter">C</span>
          </div>
          <span className="font-bold text-lg text-[#0f172a] tracking-tight">
            CanvasAI
          </span>
        </div>

        {/* Primary Navigation Menu */}
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id || (activeNav === 'create' && item.id === 'create');
            const count =
              item.id === 'history'
                ? historyCount
                : item.id === 'favorites'
                ? favoritesCount
                : null;

            return (
              <button
                key={item.id}
                onClick={() => onSelectNav(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-[#eef2ff] text-[#5850ec] font-semibold'
                    : 'text-[#64748b] hover:text-[#0f172a] hover:bg-[#f8f9fc]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? 'text-[#5850ec]' : 'text-[#94a3b8]'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                {count !== null && count > 0 && (
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/[0.04] text-[#64748b]">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom: Settings, Help & User Profile */}
      <div className="space-y-3 pt-4 border-t border-[#e5e7eb]">
        <div className="space-y-0.5">
          <button
            onClick={onOpenSettings}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium text-[#64748b] hover:text-[#0f172a] hover:bg-[#f8f9fc] transition-colors"
          >
            <Settings className="w-4 h-4 text-[#94a3b8]" />
            <span>Settings</span>
          </button>

          <button
            onClick={() => alert('CanvasAI Studio: Fast AI Image Synthesis & Intelligence platform.')}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium text-[#64748b] hover:text-[#0f172a] hover:bg-[#f8f9fc] transition-colors"
          >
            <HelpCircle className="w-4 h-4 text-[#94a3b8]" />
            <span>Help</span>
          </button>
        </div>

        {/* User Profile Card */}
        <div className="p-2.5 bg-[#f8f9fc] rounded-2xl border border-[#e5e7eb] flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#e0e7ff] text-[#4338ca] flex items-center justify-center font-bold text-xs shrink-0">
              S
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#0f172a] truncate">
                Saikumar K
              </div>
              <div className="text-[10px] text-[#5850ec] font-medium">
                Pro Plan
              </div>
            </div>
          </div>

          <ChevronRight className="w-4 h-4 text-[#94a3b8]" />
        </div>
      </div>
    </aside>
  );
}
